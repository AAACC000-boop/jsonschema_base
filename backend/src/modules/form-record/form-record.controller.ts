/**
 * @file form-record.controller.ts
 * @description 表单记录控制器实现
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
import { FormRecordService } from './form-record.service';
import {
  CreateFormRecordDto,
  UpdateFormRecordDto,
  QueryFormRecordDto,
} from './form-record.dto';
import { ResponseUtil } from '../../common/utils/response.util';
import { BusinessException } from '../../common/exceptions/business.exception';
import { ErrorCode } from '../../common/constants/error-code.enum';

/**
 * 表单记录控制器
 * @description 处理表单记录相关的HTTP请求
 */
@Controller('form-record')
export class FormRecordController {
  constructor(private readonly recordService: FormRecordService) {}

  /**
   * 创建表单记录
   * @description 提交新的表单记录
   * @param createDto - 创建参数
   * @param authorization - 认证头
   * @returns Promise<any> - 创建结果
   */
  @Post()
  async create(@Body() createDto: CreateFormRecordDto, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    const result = await this.recordService.create(userId, createDto);
    return ResponseUtil.success(result, '提交成功');
  }

  /**
   * 更新表单记录
   * @description 更新现有的表单记录
   * @param id - 记录ID
   * @param updateDto - 更新参数
   * @param authorization - 认证头
   * @returns Promise<any> - 更新结果
   */
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateFormRecordDto,
    @Headers('authorization') authorization: string,
  ) {
    const userId = this.extractUserId(authorization);
    const result = await this.recordService.update(id, userId, updateDto);
    return ResponseUtil.success(result, '更新成功');
  }

  /**
   * 删除表单记录
   * @description 删除指定的表单记录
   * @param id - 记录ID
   * @param authorization - 认证头
   * @returns Promise<any> - 删除结果
   */
  @Delete(':id')
  async delete(@Param('id') id: string, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    await this.recordService.delete(id, userId);
    return ResponseUtil.success(null, '删除成功');
  }

  /**
   * 获取表单记录详情
   * @description 根据ID获取表单记录详情
   * @param id - 记录ID
   * @param authorization - 认证头
   * @returns Promise<any> - 记录详情
   */
  @Get(':id')
  async findOne(@Param('id') id: string, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    const result = await this.recordService.findOne(id, userId);
    return ResponseUtil.success(result);
  }

  /**
   * 获取表单记录列表
   * @description 分页查询表单记录列表
   * @param queryDto - 查询参数
   * @param authorization - 认证头
   * @returns Promise<any> - 记录列表
   */
  @Get()
  async findAll(@Query() queryDto: QueryFormRecordDto, @Headers('authorization') authorization: string) {
    const userId = this.extractUserId(authorization);
    const { list, total } = await this.recordService.findAll(userId, queryDto);
    return ResponseUtil.paged(list, total, queryDto.page || 1, queryDto.pageSize || 10);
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
