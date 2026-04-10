/**
 * @file error-code.enum.ts
 * @description 应用程序错误码枚举定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

/**
 * 错误码枚举
 * @description 定义所有业务错误码，遵循以下规则：
 * - 0: 成功
 * - 1xxx: 通用错误
 * - 2xxx: 用户相关错误
 * - 3xxx: 表单模板相关错误
 * - 4xxx: 表单记录相关错误
 * - 5xxx: Schema验证相关错误
 */
export enum ErrorCode {
  SUCCESS = 0,
  
  UNKNOWN_ERROR = 1000,
  VALIDATION_ERROR = 1001,
  INVALID_PARAMETER = 1002,
  RESOURCE_NOT_FOUND = 1003,
  
  USER_NOT_FOUND = 2000,
  USER_ALREADY_EXISTS = 2001,
  INVALID_USERNAME = 2002,
  
  TEMPLATE_NOT_FOUND = 3000,
  TEMPLATE_NAME_EXISTS = 3001,
  INVALID_SCHEMA = 3002,
  SCHEMA_VERSION_MISMATCH = 3003,
  
  RECORD_NOT_FOUND = 4000,
  RECORD_VALIDATION_FAILED = 4001,
  RECORD_SCHEMA_INCOMPATIBLE = 4002,
  
  SCHEMA_VALIDATION_FAILED = 5000,
  SCHEMA_FIELD_TYPE_INVALID = 5001,
  SCHEMA_FIELD_MISSING = 5002,
  SCHEMA_VALIDATOR_INVALID = 5003,
}

/**
 * 错误码对应的消息映射
 */
export const ErrorMessage: Record<ErrorCode, string> = {
  [ErrorCode.SUCCESS]: '操作成功',
  
  [ErrorCode.UNKNOWN_ERROR]: '未知错误',
  [ErrorCode.VALIDATION_ERROR]: '数据验证失败',
  [ErrorCode.INVALID_PARAMETER]: '参数无效',
  [ErrorCode.RESOURCE_NOT_FOUND]: '资源不存在',
  
  [ErrorCode.USER_NOT_FOUND]: '用户不存在',
  [ErrorCode.USER_ALREADY_EXISTS]: '用户已存在',
  [ErrorCode.INVALID_USERNAME]: '用户名无效',
  
  [ErrorCode.TEMPLATE_NOT_FOUND]: '表单模板不存在',
  [ErrorCode.TEMPLATE_NAME_EXISTS]: '表单模板名称已存在',
  [ErrorCode.INVALID_SCHEMA]: 'Schema格式无效',
  [ErrorCode.SCHEMA_VERSION_MISMATCH]: 'Schema版本不匹配',
  
  [ErrorCode.RECORD_NOT_FOUND]: '表单记录不存在',
  [ErrorCode.RECORD_VALIDATION_FAILED]: '表单数据验证失败',
  [ErrorCode.RECORD_SCHEMA_INCOMPATIBLE]: '表单数据与Schema不兼容',
  
  [ErrorCode.SCHEMA_VALIDATION_FAILED]: 'Schema验证失败',
  [ErrorCode.SCHEMA_FIELD_TYPE_INVALID]: 'Schema字段类型无效',
  [ErrorCode.SCHEMA_FIELD_MISSING]: 'Schema缺少必要字段',
  [ErrorCode.SCHEMA_VALIDATOR_INVALID]: 'Schema验证器配置无效',
};
