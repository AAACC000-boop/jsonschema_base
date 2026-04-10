/**
 * @file form-record.service.ts
 * @description 表单记录服务实现
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { FormRecordEntity } from './form-record.entity';
import {
  CreateFormRecordDto,
  UpdateFormRecordDto,
  QueryFormRecordDto,
  FormRecordDto,
  FormRecordDetailDto,
} from './form-record.dto';
import { FormTemplateEntity } from '../form-template/form-template.entity';
import { SchemaValidationService } from '../schema-validation/schema-validation.service';
import { BusinessException } from '../../common/exceptions/business.exception';
import { ErrorCode } from '../../common/constants/error-code.enum';

/**
 * 表单记录服务
 * @description 处理表单记录相关的业务逻辑
 */
@Injectable()
export class FormRecordService {
  constructor(
    @InjectRepository(FormRecordEntity)
    private readonly recordRepository: Repository<FormRecordEntity>,
    @InjectRepository(FormTemplateEntity)
    private readonly templateRepository: Repository<FormTemplateEntity>,
    private readonly schemaValidationService: SchemaValidationService,
  ) {}

  /**
   * 创建表单记录
   * @description 提交新的表单记录
   * @param userId - 用户ID
   * @param createDto - 创建参数
   * @returns Promise<FormRecordDto> - 创建的记录
   */
  async create(userId: string, createDto: CreateFormRecordDto): Promise<FormRecordDto> {
    const template = await this.templateRepository.findOne({
      where: { id: createDto.templateId },
    });

    if (!template) {
      throw new BusinessException(ErrorCode.TEMPLATE_NOT_FOUND);
    }

    const validationResult = this.schemaValidationService.validateData(createDto.data, template.schema);
    if (!validationResult.valid) {
      throw new BusinessException(
        ErrorCode.RECORD_VALIDATION_FAILED,
        validationResult.errors.map((e) => e.message).join('; '),
      );
    }

    const record = this.recordRepository.create({
      id: uuidv4(),
      templateId: createDto.templateId,
      userId,
      data: createDto.data,
      schemaVersion: template.schemaVersion,
      schemaSnapshot: template.schema,
    });

    await this.recordRepository.save(record);

    return this.toDto(record);
  }

  /**
   * 更新表单记录
   * @description 更新现有的表单记录
   * @param id - 记录ID
   * @param userId - 用户ID
   * @param updateDto - 更新参数
   * @returns Promise<FormRecordDto> - 更新后的记录
   */
  async update(id: string, userId: string, updateDto: UpdateFormRecordDto): Promise<FormRecordDto> {
    const record = await this.findByIdAndUserId(id, userId);

    const validationResult = this.schemaValidationService.validateData(updateDto.data, record.schemaSnapshot);
    if (!validationResult.valid) {
      throw new BusinessException(
        ErrorCode.RECORD_VALIDATION_FAILED,
        validationResult.errors.map((e) => e.message).join('; '),
      );
    }

    record.data = updateDto.data;

    await this.recordRepository.save(record);

    return this.toDto(record);
  }

  /**
   * 删除表单记录
   * @description 删除指定的表单记录
   * @param id - 记录ID
   * @param userId - 用户ID
   * @returns Promise<void>
   */
  async delete(id: string, userId: string): Promise<void> {
    const record = await this.findByIdAndUserId(id, userId);
    await this.recordRepository.remove(record);
  }

  /**
   * 获取表单记录详情
   * @description 根据ID获取表单记录详情
   * @param id - 记录ID
   * @param userId - 用户ID
   * @returns Promise<FormRecordDetailDto> - 记录详情
   */
  async findOne(id: string, userId: string): Promise<FormRecordDetailDto> {
    const record = await this.recordRepository.findOne({
      where: { id, userId },
      relations: ['template'],
    });

    if (!record) {
      throw new BusinessException(ErrorCode.RECORD_NOT_FOUND);
    }

    return this.toDetailDto(record);
  }

  /**
   * 获取表单记录列表
   * @description 分页查询表单记录列表
   * @param userId - 用户ID
   * @param queryDto - 查询参数
   * @returns Promise<{ list: FormRecordDto[]; total: number }> - 记录列表和总数
   */
  async findAll(
    userId: string,
    queryDto: QueryFormRecordDto,
  ): Promise<{ list: FormRecordDto[]; total: number }> {
    const { page = 1, pageSize = 10, templateId } = queryDto;

    const whereCondition: any = { userId };
    if (templateId) {
      whereCondition.templateId = templateId;
    }

    const [records, total] = await this.recordRepository.findAndCount({
      where: whereCondition,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['template'],
    });

    return {
      list: records.map((r) => this.toDto(r)),
      total,
    };
  }

  /**
   * 根据ID和用户ID查找记录
   * @description 查找指定用户拥有的记录
   * @param id - 记录ID
   * @param userId - 用户ID
   * @returns Promise<FormRecordEntity> - 记录实体
   */
  private async findByIdAndUserId(id: string, userId: string): Promise<FormRecordEntity> {
    const record = await this.recordRepository.findOne({ where: { id, userId } });
    if (!record) {
      throw new BusinessException(ErrorCode.RECORD_NOT_FOUND);
    }
    return record;
  }

  /**
   * 转换为DTO
   * @description 将实体转换为DTO
   * @param entity - 记录实体
   * @returns FormRecordDto - 记录DTO
   */
  private toDto(entity: FormRecordEntity): FormRecordDto {
    return {
      id: entity.id,
      templateId: entity.templateId,
      userId: entity.userId,
      data: entity.data,
      schemaVersion: entity.schemaVersion,
      schemaSnapshot: entity.schemaSnapshot,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  /**
   * 转换为详情DTO
   * @description 将实体转换为详情DTO，包含模板信息和兼容性检查
   * @param entity - 记录实体
   * @returns FormRecordDetailDto - 记录详情DTO
   */
  private toDetailDto(entity: FormRecordEntity): FormRecordDetailDto {
    const template = entity.template;

    if (!template) {
      return {
        id: entity.id,
        templateId: entity.templateId,
        userId: entity.userId,
        data: entity.data,
        schemaVersion: entity.schemaVersion,
        schemaSnapshot: entity.schemaSnapshot,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt,
        templateName: '未知模板',
        templateSchema: entity.schemaSnapshot,
        currentSchemaVersion: entity.schemaVersion,
        schemaChanged: false,
        compatibilityMessages: ['模板已被删除，无法获取最新Schema信息'],
      };
    }

    const schemaChanged = template.schemaVersion !== entity.schemaVersion;

    let compatibilityMessages: string[] | undefined;
    if (schemaChanged) {
      const compatibility = this.schemaValidationService.checkSchemaCompatibility(
        entity.schemaSnapshot,
        template.schema,
      );
      compatibilityMessages = compatibility.messages;
    }

    return {
      id: entity.id,
      templateId: entity.templateId,
      userId: entity.userId,
      data: entity.data,
      schemaVersion: entity.schemaVersion,
      schemaSnapshot: entity.schemaSnapshot,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      templateName: template.name,
      templateSchema: template.schema,
      currentSchemaVersion: template.schemaVersion,
      schemaChanged,
      compatibilityMessages,
    };
  }
}
