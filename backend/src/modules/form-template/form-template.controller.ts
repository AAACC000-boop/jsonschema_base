/**
 * @file form-template.controller.ts
 * @description 表单模板控制器实现
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Headers,
} from '@nestjs/common';
import { FormTemplateService } from './form-template.service';
import {
  CreateFormTemplateDto,
  UpdateFormTemplateDto,
  QueryFormTemplateDto,
  CheckCompatibilityDto,
} from './form-template.dto';
import { ResponseUtil } from '../../common/utils/response.util';
import { BusinessException } from '../../common/exceptions/business.exception';
import { ErrorCode } from '../../common/constants/error-code.enum';

/**
 * 表单模板控制器
 * @description 处理表单模板相关的HTTP请求
 */
@Controller('form-template')
export class FormTemplateController {
  constructor(private readonly templateService: FormTemplateService) {}

  /**
   * 创建表单模板
   * @description 创建新的表单模板
   * @param createDto - 创建参数
   * @param authorization - 认证头
   * @returns Promise<any> - 创建结果
   */
  @Post()
  async create(@Body() createDto: CreateFormTemplateDto, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    const result = await this.templateService.create(userId, createDto);
    return ResponseUtil.success(result, '创建成功');
  }

  /**
   * 更新表单模板
   * @description 更新现有的表单模板
   * @param id - 模板ID
   * @param updateDto - 更新参数
   * @param authorization - 认证头
   * @returns Promise<any> - 更新结果
   */
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateFormTemplateDto,
    @Headers('authorization') authorization: string,
  ) {
    const userId = this.extractUserId(authorization);
    const result = await this.templateService.update(id, userId, updateDto);
    return ResponseUtil.success(result, '更新成功');
  }

  /**
   * 删除表单模板
   * @description 删除指定的表单模板
   * @param id - 模板ID
   * @param authorization - 认证头
   * @returns Promise<any> - 删除结果
   */
  @Delete(':id')
  async delete(@Param('id') id: string, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    await this.templateService.delete(id, userId);
    return ResponseUtil.success(null, '删除成功');
  }

  /**
   * 获取表单模板详情
   * @description 根据ID获取表单模板详情
   * @param id - 模板ID
   * @param authorization - 认证头
   * @returns Promise<any> - 模板详情
   */
  @Get(':id')
  async findOne(@Param('id') id: string, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    const result = await this.templateService.findOne(id, userId);
    return ResponseUtil.success(result);
  }

  /**
   * 获取表单模板列表
   * @description 分页查询表单模板列表
   * @param queryDto - 查询参数
   * @param authorization - 认证头
   * @returns Promise<any> - 模板列表
   */
  @Get()
  async findAll(@Query() queryDto: QueryFormTemplateDto, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    const { list, total } = await this.templateService.findAll(userId, queryDto);
    return ResponseUtil.paged(list, total, queryDto.page || 1, queryDto.pageSize || 10);
  }

  /**
   * 检查Schema兼容性
   * @description 检查新Schema与旧Schema的兼容性
   * @param id - 模板ID
   * @param checkDto - 兼容性检查参数
   * @param authorization - 认证头
   * @returns Promise<any> - 兼容性检查结果
   */
  @Post(':id/check-compatibility')
  async checkCompatibility(
    @Param('id') id: string,
    @Body() checkDto: CheckCompatibilityDto,
    @Headers('authorization') authorization: string,
  ) {
    const userId = this.extractUserId(authorization);
    const result = await this.templateService.checkCompatibility(id, userId, checkDto.schema);
    return ResponseUtil.success(result);
  }

  /**
   * 从认证头提取用户ID
   * @description 解析Authorization头获取用户ID
   * @param authorization - 认证头
   * @returns string - 用户ID
   */
  private extractUserId(authorization: string): string {
    if (!authorization) {
      throw new BusinessException(ErrorCode.USER_NOT_FOUND, '未登录');
    }

    try {
      const token = authorization.replace('Bearer ', '');
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const [userId] = decoded.split(':');
      return userId;
    } catch (error) {
      throw new BusinessException(ErrorCode.USER_NOT_FOUND, '无效的认证信息');
    }
  }
}
