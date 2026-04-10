/**
 * @file form-template.service.ts
 * @description 表单模板服务实现
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { FormTemplateEntity } from './form-template.entity';
import {
  CreateFormTemplateDto,
  UpdateFormTemplateDto,
  QueryFormTemplateDto,
  FormTemplateDto,
  SchemaCompatibilityDto,
} from './form-template.dto';
import { SchemaValidationService } from '../schema-validation/schema-validation.service';
import { BusinessException } from '../../common/exceptions/business.exception';
import { ErrorCode } from '../../common/constants/error-code.enum';

/**
 * 表单模板服务
 * @description 处理表单模板相关的业务逻辑
 */
@Injectable()
export class FormTemplateService {
  constructor(
    @InjectRepository(FormTemplateEntity)
    private readonly templateRepository: Repository<FormTemplateEntity>,
    private readonly schemaValidationService: SchemaValidationService,
  ) {}

  /**
   * 创建表单模板
   * @description 创建新的表单模板
   * @param userId - 用户ID
   * @param createDto - 创建参数
   * @returns Promise<FormTemplateDto> - 创建的模板
   */
  async create(userId: string, createDto: CreateFormTemplateDto): Promise<FormTemplateDto> {
    const existing = await this.templateRepository.findOne({
      where: { name: createDto.name, userId },
    });

    if (existing) {
      throw new BusinessException(ErrorCode.TEMPLATE_NAME_EXISTS);
    }

    const validationResult = this.schemaValidationService.validateSchemaStructure(createDto.schema);
    if (!validationResult.valid) {
      throw new BusinessException(ErrorCode.INVALID_SCHEMA, validationResult.errors.map((e) => e.message).join('; '));
    }

    const template = this.templateRepository.create({
      id: uuidv4(),
      name: createDto.name,
      userId,
      schema: createDto.schema,
      schemaVersion: createDto.schema.version,
      description: createDto.description || '',
    });

    await this.templateRepository.save(template);

    return this.toDto(template);
  }

  /**
   * 更新表单模板
   * @description 更新现有的表单模板
   * @param id - 模板ID
   * @param userId - 用户ID
   * @param updateDto - 更新参数
   * @returns Promise<FormTemplateDto> - 更新后的模板
   */
  async update(id: string, userId: string, updateDto: UpdateFormTemplateDto): Promise<FormTemplateDto> {
    const template = await this.findByIdAndUserId(id, userId);

    if (updateDto.name && updateDto.name !== template.name) {
      const existing = await this.templateRepository.findOne({
        where: { name: updateDto.name, userId },
      });

      if (existing) {
        throw new BusinessException(ErrorCode.TEMPLATE_NAME_EXISTS);
      }
      template.name = updateDto.name;
    }

    if (updateDto.schema) {
      const validationResult = this.schemaValidationService.validateSchemaStructure(updateDto.schema);
      if (!validationResult.valid) {
        throw new BusinessException(ErrorCode.INVALID_SCHEMA, validationResult.errors.map((e) => e.message).join('; '));
      }

      const compatibility = this.schemaValidationService.checkSchemaCompatibility(template.schema, updateDto.schema);
      if (!compatibility.compatible) {
        template.schemaVersion += 1;
      }

      template.schema = updateDto.schema;
    }

    if (updateDto.description !== undefined) {
      template.description = updateDto.description;
    }

    await this.templateRepository.save(template);

    return this.toDto(template);
  }

  /**
   * 删除表单模板
   * @description 删除指定的表单模板及其关联的所有记录
   * @param id - 模板ID
   * @param userId - 用户ID
   * @returns Promise<void>
   */
  async delete(id: string, userId: string): Promise<void> {
    const template = await this.findByIdAndUserId(id, userId);
    await this.templateRepository.manager.query(
      'DELETE FROM form_records WHERE template_id = ? AND user_id = ?',
      [id, userId],
    );
    await this.templateRepository.remove(template);
  }

  /**
   * 获取表单模板详情
   * @description 根据ID获取表单模板详情
   * @param id - 模板ID
   * @param userId - 用户ID
   * @returns Promise<FormTemplateDto> - 模板详情
   */
  async findOne(id: string, userId: string): Promise<FormTemplateDto> {
    const template = await this.templateRepository.findOne({ where: { id, userId } });
    if (!template) {
      throw new BusinessException(ErrorCode.TEMPLATE_NOT_FOUND);
    }
    return this.toDto(template);
  }

  /**
   * 获取表单模板列表
   * @description 分页查询表单模板列表
   * @param userId - 用户ID
   * @param queryDto - 查询参数
   * @returns Promise<{ list: FormTemplateDto[]; total: number }> - 模板列表和总数
   */
  async findAll(
    userId: string,
    queryDto: QueryFormTemplateDto,
  ): Promise<{ list: FormTemplateDto[]; total: number }> {
    const { page = 1, pageSize = 10, keyword } = queryDto;

    const whereCondition: any = { userId };
    if (keyword) {
      whereCondition.name = Like(`%${keyword}%`);
    }

    const [templates, total] = await this.templateRepository.findAndCount({
      where: whereCondition,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      list: templates.map((t) => this.toDto(t)),
      total,
    };
  }

  /**
   * 检查Schema兼容性
   * @description 检查新Schema与旧Schema的兼容性
   * @param id - 模板ID
   * @param userId - 用户ID
   * @param newSchema - 新Schema
   * @returns Promise<SchemaCompatibilityDto> - 兼容性检查结果
   */
  async checkCompatibility(id: string, userId: string, newSchema: any): Promise<SchemaCompatibilityDto> {
    const template = await this.templateRepository.findOne({ where: { id, userId } });
    if (!template) {
      throw new BusinessException(ErrorCode.TEMPLATE_NOT_FOUND);
    }

    const validationResult = this.schemaValidationService.validateSchemaStructure(newSchema);
    if (!validationResult.valid) {
      throw new BusinessException(ErrorCode.INVALID_SCHEMA, validationResult.errors.map((e) => e.message).join('; '));
    }

    const result = this.schemaValidationService.checkSchemaCompatibility(template.schema, newSchema);

    return {
      compatible: result.compatible,
      messages: result.messages,
    };
  }

  /**
   * 根据ID和用户ID查找模板
   * @description 查找指定用户拥有的模板
   * @param id - 模板ID
   * @param userId - 用户ID
   * @returns Promise<FormTemplateEntity> - 模板实体
   */
  private async findByIdAndUserId(id: string, userId: string): Promise<FormTemplateEntity> {
    const template = await this.templateRepository.findOne({ where: { id, userId } });
    if (!template) {
      throw new BusinessException(ErrorCode.TEMPLATE_NOT_FOUND);
    }
    return template;
  }

  /**
   * 转换为DTO
   * @description 将实体转换为DTO
   * @param entity - 模板实体
   * @returns FormTemplateDto - 模板DTO
   */
  private toDto(entity: FormTemplateEntity): FormTemplateDto {
    return {
      id: entity.id,
      name: entity.name,
      userId: entity.userId,
      schema: entity.schema,
      schemaVersion: entity.schemaVersion,
      description: entity.description,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}
