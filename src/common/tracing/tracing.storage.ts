/**
 * traceId 存储 - AsyncLocalStorage 实现
 *
 * 功能说明：
 * - 使用 Node.js AsyncLocalStorage 实现 traceId 存储
 * - 可以在整个异步调用链中传递 traceId
 * - 无需修改函数签名即可实现 traceId 传播
 *
 * 使用场景：
 * - 在 TracingMiddleware 中使用，用于存储当前请求的 traceId
 * - LoggerService 从中读取 traceId 并添加到日志
 * - 任何需要获取当前请求 traceId 的地方使用
 */
import { AsyncLocalStorage } from 'async_hooks';

/**
 * traceId 存储上下文接口
 */
export interface TracingStore {
  /**
   * 当前请求的 traceId
   */
  traceId: string;
}

/**
 * 全局 AsyncLocalStorage 实例
 * 用于在异步调用链中存储 traceId
 */
export const tracingStorage = new AsyncLocalStorage<TracingStore>();
