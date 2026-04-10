/**
 * @file business.exception.ts
 * @description 业务异常类定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode, ErrorMessage } from '../constants/error-code.enum';

/**
 * 业务异常类
 * @description 用于抛出业务逻辑相关的异常
 */
export class BusinessException extends HttpException {
  private readonly errorCode: ErrorCode;

  /**
   * 构造函数
   * @param errorCode - 错误码
   * @param message - 自定义错误消息（可选）
   */
  constructor(errorCode: ErrorCode, message?: string) {
    const errorMessage = message || ErrorMessage[errorCode] || '未知错误';
    super(
      {
        code: errorCode,
        message: errorMessage,
        data: null,
        timestamp: Date.now(),
      },
      HttpStatus.OK,
    );
    this.errorCode = errorCode;
  }

  /**
   * 获取错误码
   * @returns ErrorCode - 错误码
   */
  getErrorCode(): ErrorCode {
    return this.errorCode;
  }
}
