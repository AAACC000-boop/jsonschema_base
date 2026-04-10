/**
 * @file schema-validation.service.ts
 * @description Schema验证服务实现
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { Injectable } from '@nestjs/common';
import { FormSchema, SchemaField, FieldType } from '../../common/types/schema-field.types';
import { BusinessException } from '../../common/exceptions/business.exception';
import { ErrorCode } from '../../common/constants/error-code.enum';

/**
 * 验证结果接口
 * @description 定义字段验证结果结构
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

/**
 * 验证错误接口
 * @description 定义验证错误详情
 */
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

/**
 * Schema验证服务
 * @description 提供Schema结构和数据的验证功能
 */
@Injectable()
export class SchemaValidationService {
  /**
   * 验证Schema结构
   * @description 验证Schema的结构是否合法
   * @param schema - 待验证的Schema对象
   * @returns ValidationResult - 验证结果
   */
  validateSchemaStructure(schema: any): ValidationResult {
    const errors: ValidationError[] = [];

    if (!schema || typeof schema !== 'object') {
      errors.push({ field: 'schema', message: 'Schema必须是一个对象' });
      return { valid: false, errors };
    }

    if (typeof schema.version !== 'number' || schema.version < 1) {
      errors.push({ field: 'version', message: 'Schema版本必须是大于0的数字' });
    }

    if (!Array.isArray(schema.fields)) {
      errors.push({ field: 'fields', message: 'fields必须是一个数组' });
      return { valid: false, errors };
    }

    schema.fields.forEach((field: any, index: number) => {
      const fieldErrors = this.validateFieldDefinition(field, index);
      errors.push(...fieldErrors);
    });

    const keys = schema.fields.map((f: any) => f.key);
    const duplicateKeys = keys.filter((key: string, index: number) => keys.indexOf(key) !== index);
    if (duplicateKeys.length > 0) {
      errors.push({ field: 'fields', message: `存在重复的字段key: ${duplicateKeys.join(', ')}` });
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * 验证字段定义
   * @description 验证单个字段定义是否合法
   * @param field - 字段定义
   * @param index - 字段索引
   * @returns ValidationError[] - 验证错误列表
   */
  private validateFieldDefinition(field: any, index: number): ValidationError[] {
    const errors: ValidationError[] = [];
    const prefix = `fields[${index}]`;

    if (!field || typeof field !== 'object') {
      errors.push({ field: prefix, message: '字段定义必须是一个对象' });
      return errors;
    }

    if (!field.key || typeof field.key !== 'string') {
      errors.push({ field: `${prefix}.key`, message: '字段key必须是非空字符串' });
    }

    if (!field.label || typeof field.label !== 'string') {
      errors.push({ field: `${prefix}.label`, message: '字段label必须是非空字符串' });
    }

    const validTypes = Object.values(FieldType);
    if (!validTypes.includes(field.type)) {
      errors.push({
        field: `${prefix}.type`,
        message: `字段类型必须是: ${validTypes.join(', ')}之一`,
        value: field.type,
      });
    }

    if (typeof field.required !== 'boolean') {
      errors.push({ field: `${prefix}.required`, message: 'required必须是布尔值' });
    }

    if (field.type === FieldType.SELECT) {
      if (!Array.isArray(field.options) || field.options.length === 0) {
        errors.push({ field: `${prefix}.options`, message: 'select类型字段必须提供options数组' });
      }
    }

    if (field.validators) {
      const validatorErrors = this.validateValidators(field.validators, prefix);
      errors.push(...validatorErrors);
    }

    return errors;
  }

  /**
   * 验证验证器配置
   * @description 验证字段的验证器配置是否合法
   * @param validators - 验证器配置
   * @param prefix - 字段前缀
   * @returns ValidationError[] - 验证错误列表
   */
  private validateValidators(validators: any, prefix: string): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof validators !== 'object') {
      errors.push({ field: `${prefix}.validators`, message: 'validators必须是一个对象' });
      return errors;
    }

    const { min, max, minLength, maxLength } = validators;

    if (min !== undefined && typeof min !== 'number') {
      errors.push({ field: `${prefix}.validators.min`, message: 'min必须是数字' });
    }

    if (max !== undefined && typeof max !== 'number') {
      errors.push({ field: `${prefix}.validators.max`, message: 'max必须是数字' });
    }

    if (minLength !== undefined && typeof minLength !== 'number') {
      errors.push({ field: `${prefix}.validators.minLength`, message: 'minLength必须是数字' });
    }

    if (maxLength !== undefined && typeof maxLength !== 'number') {
      errors.push({ field: `${prefix}.validators.maxLength`, message: 'maxLength必须是数字' });
    }

    if (min !== undefined && max !== undefined && min > max) {
      errors.push({ field: `${prefix}.validators`, message: 'min不能大于max' });
    }

    if (minLength !== undefined && maxLength !== undefined && minLength > maxLength) {
      errors.push({ field: `${prefix}.validators`, message: 'minLength不能大于maxLength' });
    }

    return errors;
  }

  /**
   * 验证数据
   * @description 根据Schema验证数据
   * @param data - 待验证的数据
   * @param schema - Schema定义
   * @returns ValidationResult - 验证结果
   */
  validateData(data: any, schema: FormSchema): ValidationResult {
    const errors: ValidationError[] = [];

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      errors.push({ field: 'data', message: '数据必须是一个对象' });
      return { valid: false, errors };
    }

    const schemaFieldKeys = new Set(schema.fields.map((f) => f.key));

    Object.keys(data).forEach((key) => {
      if (!schemaFieldKeys.has(key)) {
        errors.push({ field: key, message: `字段"${key}"不在Schema定义中`, value: data[key] });
      }
    });

    schema.fields.forEach((field) => {
      const value = data[field.key];
      const fieldErrors = this.validateFieldValue(value, field);
      errors.push(...fieldErrors);
    });

    return { valid: errors.length === 0, errors };
  }

  /**
   * 验证字段值
   * @description 验证单个字段的值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns ValidationError[] - 验证错误列表
   */
  private validateFieldValue(value: any, field: SchemaField): ValidationError[] {
    const errors: ValidationError[] = [];

    if (value === undefined || value === null || value === '') {
      if (field.required) {
        errors.push({ field: field.key, message: `${field.label}是必填项` });
      }
      return errors;
    }

    switch (field.type) {
      case FieldType.STRING:
      case FieldType.TEXTAREA:
        errors.push(...this.validateStringValue(value, field));
        break;
      case FieldType.NUMBER:
        errors.push(...this.validateNumberValue(value, field));
        break;
      case FieldType.BOOLEAN:
        errors.push(...this.validateBooleanValue(value, field));
        break;
      case FieldType.SELECT:
        errors.push(...this.validateSelectValue(value, field));
        break;
      case FieldType.ARRAY_STRING:
        errors.push(...this.validateArrayStringValue(value, field));
        break;
    }

    return errors;
  }

  /**
   * 验证字符串值
   * @description 验证string和textarea类型的字段值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns ValidationError[] - 验证错误列表
   */
  private validateStringValue(value: any, field: SchemaField): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'string') {
      errors.push({ field: field.key, message: `${field.label}必须是字符串`, value });
      return errors;
    }

    if (field.validators) {
      if (field.validators.minLength !== undefined && value.length < field.validators.minLength) {
        errors.push({
          field: field.key,
          message: `${field.label}长度不能小于${field.validators.minLength}`,
          value,
        });
      }

      if (field.validators.maxLength !== undefined && value.length > field.validators.maxLength) {
        errors.push({
          field: field.key,
          message: `${field.label}长度不能大于${field.validators.maxLength}`,
          value,
        });
      }
    }

    return errors;
  }

  /**
   * 验证数字值
   * @description 验证number类型的字段值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns ValidationError[] - 验证错误列表
   */
  private validateNumberValue(value: any, field: SchemaField): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'number' || isNaN(value)) {
      errors.push({ field: field.key, message: `${field.label}必须是数字`, value });
      return errors;
    }

    if (field.validators) {
      if (field.validators.min !== undefined && value < field.validators.min) {
        errors.push({
          field: field.key,
          message: `${field.label}不能小于${field.validators.min}`,
          value,
        });
      }

      if (field.validators.max !== undefined && value > field.validators.max) {
        errors.push({
          field: field.key,
          message: `${field.label}不能大于${field.validators.max}`,
          value,
        });
      }
    }

    return errors;
  }

  /**
   * 验证布尔值
   * @description 验证boolean类型的字段值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns ValidationError[] - 验证错误列表
   */
  private validateBooleanValue(value: any, field: SchemaField): ValidationError[] {
    const errors: ValidationError[] = [];

    if (typeof value !== 'boolean') {
      errors.push({ field: field.key, message: `${field.label}必须是布尔值`, value });
    }

    return errors;
  }

  /**
   * 验证选择值
   * @description 验证select类型的字段值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns ValidationError[] - 验证错误列表
   */
  private validateSelectValue(value: any, field: SchemaField): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!field.options || !Array.isArray(field.options)) {
      errors.push({ field: field.key, message: `${field.label}选项配置无效` });
      return errors;
    }

    if (!field.options.includes(value)) {
      errors.push({
        field: field.key,
        message: `${field.label}必须是以下选项之一: ${field.options.join(', ')}`,
        value,
      });
    }

    return errors;
  }

  /**
   * 验证字符串数组值
   * @description 验证array<string>类型的字段值
   * @param value - 字段值
   * @param field - 字段定义
   * @returns ValidationError[] - 验证错误列表
   */
  private validateArrayStringValue(value: any, field: SchemaField): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!Array.isArray(value)) {
      errors.push({ field: field.key, message: `${field.label}必须是数组`, value });
      return errors;
    }

    value.forEach((item, index) => {
      if (typeof item !== 'string') {
        errors.push({
          field: `${field.key}[${index}]`,
          message: `${field.label}的第${index + 1}项必须是字符串`,
          value: item,
        });
      }
    });

    if (field.validators) {
      if (field.validators.minLength !== undefined && value.length < field.validators.minLength) {
        errors.push({
          field: field.key,
          message: `${field.label}至少需要${field.validators.minLength}项`,
          value,
        });
      }

      if (field.validators.maxLength !== undefined && value.length > field.validators.maxLength) {
        errors.push({
          field: field.key,
          message: `${field.label}最多只能有${field.validators.maxLength}项`,
          value,
        });
      }
    }

    return errors;
  }

  /**
   * 检查Schema兼容性
   * @description 检查新旧Schema是否兼容
   * @param oldSchema - 旧Schema
   * @param newSchema - 新Schema
   * @returns { compatible: boolean; messages: string[] } - 兼容性检查结果
   */
  checkSchemaCompatibility(
    oldSchema: FormSchema,
    newSchema: FormSchema,
  ): { compatible: boolean; messages: string[] } {
    const messages: string[] = [];
    let compatible = true;

    const oldFieldMap = new Map(oldSchema.fields.map((f) => [f.key, f]));
    const newFieldMap = new Map(newSchema.fields.map((f) => [f.key, f]));

    oldSchema.fields.forEach((oldField) => {
      const newField = newFieldMap.get(oldField.key);
      if (!newField) {
        messages.push(`字段"${oldField.key}"已被删除`);
        compatible = false;
      } else if (newField.type !== oldField.type) {
        messages.push(`字段"${oldField.key}"的类型已从"${oldField.type}"变更为"${newField.type}"`);
        compatible = false;
      } else if (!newField.required && oldField.required) {
        messages.push(`字段"${oldField.key}"从必填变为可选`);
      }
    });

    newSchema.fields.forEach((newField) => {
      const oldField = oldFieldMap.get(newField.key);
      if (!oldField && newField.required) {
        messages.push(`新增必填字段"${newField.key}"`);
        compatible = false;
      }
    });

    return { compatible, messages };
  }

  /**
   * 获取默认值
   * @description 根据Schema生成默认数据
   * @param schema - Schema定义
   * @returns Record<string, any> - 默认数据对象
   */
  getDefaultValues(schema: FormSchema): Record<string, any> {
    const data: Record<string, any> = {};

    schema.fields.forEach((field) => {
      if (field.defaultValue !== undefined) {
        data[field.key] = field.defaultValue;
      } else {
        data[field.key] = this.getDefaultValueByType(field.type);
      }
    });

    return data;
  }

  /**
   * 根据类型获取默认值
   * @description 根据字段类型返回默认值
   * @param type - 字段类型
   * @returns any - 默认值
   */
  private getDefaultValueByType(type: FieldType): any {
    switch (type) {
      case FieldType.STRING:
      case FieldType.TEXTAREA:
        return '';
      case FieldType.NUMBER:
        return 0;
      case FieldType.BOOLEAN:
        return false;
      case FieldType.SELECT:
        return '';
      case FieldType.ARRAY_STRING:
        return [];
      default:
        return null;
    }
  }
}
