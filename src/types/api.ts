/**
 * API响应基础类型
 */
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  detail?: string;
}

/**
 * 分页请求参数
 */
export interface PaginationParams {
  skip?: number;
  limit?: number;
}

/**
 * 分页响应
 */
export interface PaginationResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

