/**
 * 请求日志装饰器
 *
 * 功能说明：
 * - @NoRequestLog 装饰器用于标记 Controller 方法不记录请求日志
 * - 配合 ResponseInterceptor 使用，实现精细化控制
 *
 * 使用场景：
 * - 敏感操作（如登录、密码修改）不希望记录入参日志
 * - 高频接口不需要记录日志以减少日志量
 *
 * @example
 * @Controller('auth')
 * export class AuthController {
 *   @NoRequestLog()
 *   @Post('login')
 *   login(@Body() dto: LoginDto) { ... }
 * }
 */
import { SetMetadata } from '@nestjs/common';

/**
 * 装饰器元数据 key
 */
export const NO_REQUEST_LOG_KEY = 'no_request_log';

/**
 * 跳过请求日志记录装饰器
 * 标注此装饰器的方法不会记录请求入参和耗时日志
 */
export const NoRequestLog = () => SetMetadata(NO_REQUEST_LOG_KEY, true);
