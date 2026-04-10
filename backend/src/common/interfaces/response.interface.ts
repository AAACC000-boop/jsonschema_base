/**
 * @file response.interface.ts
 * @description 统一API响应格式接口定义
 * @author JSON Schema Form Builder Team
 * @version 1.0.0
 */

/**
 * 统一API响应接口
 * @template T - 响应数据类型
 */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

/**
 * 分页响应数据接口
 * @template T - 数据项类型
 */
export interface PagedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}
