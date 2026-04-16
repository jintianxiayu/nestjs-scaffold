/**
 * 响应拦截器 - 统一封装响应格式 + 请求日志记录
 *
 * 功能说明：
 * - 拦截所有 Controller 返回值
 * - 对 JSON 类型响应进行统一封装为 {code: 0, data: ...} 格式
 * - 记录请求入参和耗时日志
 * - 非 JSON 响应（文件流、HTML、重定向、SSE）保持原样
 *
 * 使用场景：
 * - 在 AppModule 中全局注册
 * - 自动处理所有 HTTP 响应和请求日志
 */
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { Response } from 'express';
import { ResponseBody } from './response.types';
import { NO_REQUEST_LOG_KEY } from '../request-log/request-log.decorator';
import { LoggerFactory } from '../logger/logger.factory';

/**
 * 获取当前请求的 traceId
 */
function getTraceId(): string | undefined {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { tracingStorage } = require('../tracing/tracing.storage');
  const store = tracingStorage.getStore();
  return store?.traceId;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  /**
   * 拦截处理方法
   * 检测响应类型并决定是否需要封装，同时记录请求日志
   *
   * @param context - 执行上下文，包含请求和响应对象
   * @param next - 下一个处理程序
   * @returns  Observable<ResponseBody | T>
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ResponseBody | unknown> {
    const response = context.switchToHttp().getResponse<Response>();
    const handler = context.getHandler();

    // 检查是否有 @NoRequestLog 装饰器
    const noLog = Reflect.getMetadata(NO_REQUEST_LOG_KEY, handler);
    if (noLog) {
      return this.handleResponse(response, next);
    }

    // 获取请求信息
    const request = context.switchToHttp().getRequest();
    const { method, path, body, query, params } = request;
    const traceId = getTraceId();
    const startTime = Date.now();

    return this.handleResponse(response, next, {
      method,
      path,
      body,
      query,
      params,
      traceId,
      startTime,
    });
  }

  /**
   * 处理响应，记录日志
   */
  private handleResponse(
    response: Response,
    next: CallHandler,
    logContext?: {
      method: string;
      path: string;
      body: unknown;
      query: unknown;
      params: unknown;
      traceId?: string;
      startTime: number;
    },
  ): Observable<ResponseBody | unknown> {
    return next.handle().pipe(
      tap(() => {
        // 记录成功请求日志
        if (logContext) {
          const duration = Date.now() - logContext.startTime;
          const logger = LoggerFactory.getLogger('http');
          logger.info(
            `${logContext.method}-${logContext.path} - ${duration}ms`,
            {
              body: logContext.body,
              query: logContext.query,
              params: logContext.params,
            },
          );
        }
      }),
      catchError((err) => {
        // 记录异常请求日志
        if (logContext) {
          const duration = Date.now() - logContext.startTime;
          const logger = LoggerFactory.getLogger('http');
          logger.error(
            `${logContext.method}-${logContext.path} - ${duration}ms - ${err.message}`,
            {
              body: logContext.body,
              query: logContext.query,
              params: logContext.params,
            },
          );
        }
        throw err;
      }),
      map((data) => {
        // 响应封装逻辑
        // 1. 非 JSON Content-Type → 跳过封装
        const contentType = response.getHeader('content-type');
        if (
          contentType &&
          !String(contentType).includes('application/json')
        ) {
          return data;
        }

        // 2. 204 No Content → 跳过封装
        if (response.statusCode === 204) {
          return data;
        }

        // 3. 重定向响应（状态码 3xx）→ 跳过封装
        if (response.statusCode >= 300 && response.statusCode < 400) {
          return data;
        }

        // 4. 正常 JSON 响应 → 封装为统一格式
        return { code: 0, data };
      }),
    );
  }
}
