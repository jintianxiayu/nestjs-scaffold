/**
 * 响应类型定义
 *
 * 功能说明：
 * - 定义统一响应格式的结构
 * - 用于全局响应拦截器封装响应数据
 *
 * 使用场景：
 * - ResponseInterceptor 根据此类型封装所有 JSON 响应
 * - 客户端根据此格式解析响应数据
 */
export interface ResponseBody<T = unknown> {
  /**
   * 状态码，0 表示成功
   */
  code: number;

  /**
   * 响应数据
   */
  data: T;
}
