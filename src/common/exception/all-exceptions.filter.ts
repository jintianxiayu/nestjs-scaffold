/**
 * 全局异常过滤器
 *
 * 功能说明：
 * - 捕获所有未处理的异常
 * - 统一异常响应格式为 {code: XYYZZZ, message: string, data: null}
 * - 根据异常类型映射到正确的错误码
 *
 * 使用场景：
 * - 在 AppModule 中全局注册
 * - 统一处理所有 HTTP 响应中发生的异常
 */
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Inject,
} from '@nestjs/common';
import { Response } from 'express';
import { BusinessException } from './business.exception';
import { getErrorCodeByStatus, ErrorMessages } from './error-codes';

/**
 * 响应体结构
 */
interface ErrorResponseBody {
  code: number;
  message: string;
  data: null;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  /**
   * 异常过滤处理
   *
   * @param exception - 被捕获的异常对象
   * @param host - 参数宿主对象，包含请求和响应对象
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let code: number;
    let message: string;

    if (exception instanceof BusinessException) {
      // 业务异常：使用自定义错误码和消息
      code = exception.code;
      message = exception.message;
    } else if (exception instanceof HttpException) {
      // HTTP 异常：根据状态码映射错误码
      const statusCode = exception.getStatus();
      code = getErrorCodeByStatus(statusCode);

      // 获取异常响应消息，如果为空则使用默认消息
      const exceptionResponse = exception.getResponse();
      message =
        typeof exceptionResponse === 'string'
          ? exceptionResponse
          : (exceptionResponse as { message?: string }).message ||
            ErrorMessages[code] ||
            '未知错误';
    } else {
      // 未知异常：返回 500 错误
      code = 50000;
      message = ErrorMessages[50000] || '服务器内部错误';
    }

    const errorBody: ErrorResponseBody = {
      code,
      message,
      data: null,
    };

    response.status(200).json(errorBody);
  }
}
