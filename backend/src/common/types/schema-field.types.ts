/**
 * @file schema-field.types.ts
 * @description Schema字段类型定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

/**
 * 字段类型枚举
 * @description 定义支持的所有字段类型
 */
export enum FieldType {
  STRING = 'string',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  SELECT = 'select',
  TEXTAREA = 'textarea',
  ARRAY_STRING = 'array<string>',
}

/**
 * 验证器配置接口
 * @description 定义字段验证规则
 */
export interface ValidatorConfig {
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
}

/**
 * Schema字段定义接口
 * @description 定义单个字段的完整配置
 */
export interface SchemaField {
  key: string;
  label: string;
  type: FieldType;
  required: boolean;
  defaultValue?: any;
  placeholder?: string;
  validators?: ValidatorConfig;
  options?: string[];
  optionsText?: string;
}

/**
 * 表单Schema定义接口
 * @description 定义完整的表单Schema结构
 */
export interface FormSchema {
  version: number;
  fields: SchemaField[];
}
