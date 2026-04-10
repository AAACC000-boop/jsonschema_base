/**
 * @file http-exception.filter.ts
 * @description 全局HTTP异常过滤器
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiResponse } from '../interfaces/response.interface';
import { ErrorCode, ErrorMessage } from '../constants/error-code.enum';
import { BusinessException } from '../exceptions/business.exception';

/**
 * 全局HTTP异常过滤器
 * @description 捕获所有异常并统一格式化响应
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  /**
   * 捕获异常并处理
   * @param exception - 异常对象
   * @param host - 参数宿主
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    
    let errorResponse: ApiResponse;
    let status: number;

    if (exception instanceof BusinessException) {
      status = HttpStatus.OK;
      errorResponse = {
        code: exception.getErrorCode(),
        message: exception.message,
        data: null,
        timestamp: Date.now(),
      };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resp = exceptionResponse as any;
        errorResponse = {
          code: resp.code || ErrorCode.VALIDATION_ERROR,
          message: resp.message || exception.message,
          data: null,
          timestamp: Date.now(),
        };
      } else {
        errorResponse = {
          code: ErrorCode.VALIDATION_ERROR,
          message: exception.message,
          data: null,
          timestamp: Date.now(),
        };
      }
    } else {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      errorResponse = {
        code: ErrorCode.UNKNOWN_ERROR,
        message: ErrorMessage[ErrorCode.UNKNOWN_ERROR],
        data: null,
        timestamp: Date.now(),
      };
      
      this.logger.error('Unexpected error:', exception);
    }

    response.status(status).json(errorResponse);
  }
}
