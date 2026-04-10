/**
 * @file form-template.dto.ts
 * @description 表单模板相关DTO定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsObject,
  ValidateNested,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  Min,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { FieldType, FormSchema, SchemaField, ValidatorConfig } from '../../common/types/schema-field.types';

/**
 * 验证器配置DTO
 * @description 定义验证器配置参数
 */
export class ValidatorConfigDto implements ValidatorConfig {
  @IsOptional()
  @IsNumber()
  min?: number;

  @IsOptional()
  @IsNumber()
  max?: number;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: '最小长度不能为负数' })
  minLength?: number;

  @IsOptional()
  @IsNumber()
  @Min(0, { message: '最大长度不能为负数' })
  maxLength?: number;
}

/**
 * Schema字段DTO
 * @description 定义Schema字段参数
 */
export class SchemaFieldDto implements SchemaField {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  label: string;

  @IsEnum(FieldType)
  type: FieldType;

  @IsBoolean()
  required: boolean;

  @IsOptional()
  defaultValue?: any;

  @IsOptional()
  @IsString()
  placeholder?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ValidatorConfigDto)
  validators?: ValidatorConfigDto;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[];

  @IsOptional()
  @IsString()
  optionsText?: string;
}

/**
 * 表单Schema DTO
 * @description 定义表单Schema参数
 */
export class FormSchemaDto implements FormSchema {
  @IsNumber()
  @Min(1, { message: 'Schema版本必须是大于0的数字' })
  version: number;

  @IsArray()
  @IsNotEmpty({ message: 'Schema字段不能为空' })
  @ValidateNested({ each: true })
  @Type(() => SchemaFieldDto)
  fields: SchemaFieldDto[];
}

/**
 * 创建表单模板DTO
 * @description 定义创建表单模板请求参数
 */
export class CreateFormTemplateDto {
  @IsString()
  @IsNotEmpty({ message: '模板名称不能为空' })
  @MinLength(2, { message: '模板名称至少2个字符' })
  @MaxLength(100, { message: '模板名称最多100个字符' })
  name: string;

  @IsNotEmpty({ message: 'Schema不能为空' })
  @IsObject({ message: 'Schema必须是对象' })
  @ValidateNested()
  @Type(() => FormSchemaDto)
  schema: FormSchemaDto;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: '描述最多500个字符' })
  description?: string;
}

/**
 * 更新表单模板DTO
 * @description 定义更新表单模板请求参数
 */
export class UpdateFormTemplateDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: '模板名称至少2个字符' })
  @MaxLength(100, { message: '模板名称最多100个字符' })
  name?: string;

  @IsOptional()
  @IsObject({ message: 'Schema必须是对象' })
  @ValidateNested()
  @Type(() => FormSchemaDto)
  schema?: FormSchemaDto;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: '描述最多500个字符' })
  description?: string;
}

/**
 * Schema兼容性检查请求DTO
 * @description 定义Schema兼容性检查请求参数
 */
export class CheckCompatibilityDto {
  @IsNotEmpty({ message: 'Schema不能为空' })
  @IsObject({ message: 'Schema必须是对象' })
  schema: any;
}

/**
 * 表单模板列表查询DTO
 * @description 定义表单模板列表查询参数
 */
export class QueryFormTemplateDto {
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
  keyword?: string;
}

/**
 * 表单模板响应DTO
 * @description 定义表单模板响应结构
 */
export class FormTemplateDto {
  id: string;
  name: string;
  userId: string;
  schema: FormSchema;
  schemaVersion: number;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Schema兼容性检查结果DTO
 * @description 定义Schema兼容性检查结果
 */
export class SchemaCompatibilityDto {
  compatible: boolean;
  messages: string[];
}
