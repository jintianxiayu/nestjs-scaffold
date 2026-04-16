/**
 * 错误码定义
 *
 * 功能说明：
 * - 定义 XYYZZZ 格式错误码（X=HTTP系列，YY=模块编号，ZZZ=错误序号）
 * - 提供错误码到错误消息的映射
 *
 * 使用场景：
 * - AllExceptionsFilter 使用这些常量生成错误响应
 * - BusinessException 异常使用这些错误码
 */
export const ErrorCodes = {
  // 通用错误 (X=4/5, YY=00)
  ERR_VALIDATION_FAILED: 40000, // 参数校验失败
  ERR_UNAUTHORIZED: 40100, // 认证失败
  ERR_FORBIDDEN: 40300, // 禁止访问
  ERR_NOT_FOUND: 40400, // 资源不存在
  ERR_INTERNAL_SERVER: 50000, // 服务器内部错误
} as const;

export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes];

/**
 * 错误码描述映射
 */
export const ErrorMessages: Record<number, string> = {
  [ErrorCodes.ERR_VALIDATION_FAILED]: '参数校验失败',
  [ErrorCodes.ERR_UNAUTHORIZED]: '认证失败',
  [ErrorCodes.ERR_FORBIDDEN]: '禁止访问',
  [ErrorCodes.ERR_NOT_FOUND]: '资源不存在',
  [ErrorCodes.ERR_INTERNAL_SERVER]: '服务器内部错误',
};

/**
 * 根据 HTTP 状态码获取默认错误码
 *
 * @param statusCode - HTTP 状态码
 * @returns 错误码
 */
export function getErrorCodeByStatus(statusCode: number): number {
  switch (statusCode) {
    case 400:
      return ErrorCodes.ERR_VALIDATION_FAILED;
    case 401:
      return ErrorCodes.ERR_UNAUTHORIZED;
    case 403:
      return ErrorCodes.ERR_FORBIDDEN;
    case 404:
      return ErrorCodes.ERR_NOT_FOUND;
    default:
      return ErrorCodes.ERR_INTERNAL_SERVER;
  }
}
