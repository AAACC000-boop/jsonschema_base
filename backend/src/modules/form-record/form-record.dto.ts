/**
 * @file form-record.dto.ts
 * @description 表单记录相关DTO定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import {
  IsString,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 创建表单记录DTO
 * @description 定义创建表单记录请求参数
 */
export class CreateFormRecordDto {
  @IsString()
  @IsNotEmpty({ message: '模板ID不能为空' })
  templateId: string;

  @IsNotEmpty({ message: '表单数据不能为空' })
  @IsObject({ message: '表单数据必须是对象' })
  data: Record<string, any>;
}

/**
 * 更新表单记录DTO
 * @description 定义更新表单记录请求参数
 */
export class UpdateFormRecordDto {
  @IsNotEmpty({ message: '表单数据不能为空' })
  @IsObject({ message: '表单数据必须是对象' })
  data: Record<string, any>;
}

/**
 * 表单记录列表查询DTO
 * @description 定义表单记录列表查询参数
 */
export class QueryFormRecordDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number = 1;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  pageSize?: number = 10;

  @IsOptional()
  @IsString()
  templateId?: string;
}

/**
 * 表单记录响应DTO
 * @description 定义表单记录响应结构
 */
export class FormRecordDto {
  id: string;
  templateId: string;
  userId: string;
  data: Record<string, any>;
  schemaVersion: number;
  schemaSnapshot: any;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 表单记录详情响应DTO
 * @description 定义表单记录详情响应结构（包含模板信息）
 */
export class FormRecordDetailDto extends FormRecordDto {
  templateName: string;
  templateSchema: any;
  currentSchemaVersion: number;
  schemaChanged: boolean;
  compatibilityMessages?: string[];
}
