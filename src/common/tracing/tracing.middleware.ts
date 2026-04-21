/**
 * Tracing 中间件 - traceId 提取和生成
 *
 * 功能说明：
 * - 拦截所有 HTTP 请求
 * - 从请求头提取 x-trace-id，如果不存在则生成 uuid
 * - 将 traceId 存储到 AsyncLocalStorage，供整个调用链使用
 *
 * 使用场景：
 * - 在 AppModule 中全局注册
 * - 所有进入应用的请求都会经过此中间件
 */
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { tracingStorage } from './tracing.storage';

/** traceId 请求头名称 */
const TRACE_ID_HEADER = 'x-trace-id';

/**
 * TracingMiddleware 类
 * 实现 NestJS 中间件接口
 */
@Injectable()
export class TracingMiddleware implements NestMiddleware {
  /**
   * 中间件处理函数
   * 提取或生成 traceId，并存储到 AsyncLocalStorage
   *
   * @param request - Express 请求对象
   * @param response - Express 响应对象
   * @param next - 下一个中间件函数
   */
  use(request: Request, response: Response, next: NextFunction): void {
    // 从请求头提取 traceId，如果不存在则生成 uuid
    const traceId = (request.headers[TRACE_ID_HEADER] as string) || randomUUID();

    // 将 traceId 存储到 AsyncLocalStorage
    // 这样在同一个异步调用链中都可以通过 tracingStorage.getStore() 获取
    tracingStorage.run({ traceId }, () => next());
  }
}
