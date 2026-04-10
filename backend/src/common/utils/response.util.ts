/**
 * @file response.util.ts
 * @description 统一API响应工具类
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

import { ApiResponse } from '../interfaces/response.interface';
import { ErrorCode, ErrorMessage } from '../constants/error-code.enum';

/**
 * 统一响应工具类
 * @description 提供统一的API响应格式化方法
 */
export class ResponseUtil {
  /**
   * 成功响应
   * @template T - 数据类型
   * @param data - 响应数据
   * @param message - 响应消息
   * @returns ApiResponse<T> - 格式化的成功响应
   */
  static success<T>(data?: T | null, message: string = '操作成功'): ApiResponse<T | null> {
    return {
      code: ErrorCode.SUCCESS,
      message,
      data: data ?? null,
      timestamp: Date.now(),
    };
  }

  /**
   * 错误响应
   * @param errorCode - 错误码
   * @param message - 自定义错误消息（可选）
   * @returns ApiResponse<null> - 格式化的错误响应
   */
  static error(errorCode: ErrorCode, message?: string): ApiResponse<null> {
    return {
      code: errorCode,
      message: message || ErrorMessage[errorCode] || '未知错误',
      data: null,
      timestamp: Date.now(),
    };
  }

  /**
   * 分页成功响应
   * @template T - 数据项类型
   * @param list - 数据列表
   * @param total - 总数
   * @param page - 当前页码
   * @param pageSize - 每页大小
   * @param message - 响应消息
   * @returns ApiResponse<PagedData<T>> - 格式化的分页响应
   */
  static paged<T>(
    list: T[],
    total: number,
    page: number,
    pageSize: number,
    message: string = '操作成功',
  ): ApiResponse<{ list: T[]; total: number; page: number; pageSize: number }> {
    return {
      code: ErrorCode.SUCCESS,
      message,
      data: {
        list,
        total,
        page,
        pageSize,
      },
      timestamp: Date.now(),
    };
  }
}
