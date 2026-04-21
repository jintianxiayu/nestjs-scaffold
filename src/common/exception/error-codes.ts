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

  // 验证码相关 (1000-1999)
  ERR_CODE_TOO_FREQUENT: 1001, // 发送频率过快
  ERR_CODE_TYPE_INVALID: 1002, // 验证码类型不支持
  ERR_CODE_ACCOUNT_EXISTS: 1003, // 账号已存在（register 时）
  ERR_CODE_ACCOUNT_NOT_FOUND: 1004, // 账号不存在（login/bind 时）
  ERR_CODE_INVALID_OR_EXPIRED: 1005, // 验证码无效或已过期
  ERR_CODE_MAX_ATTEMPTS: 1006, // 验证码错误次数超限
  ERR_CODE_WRONG: 1007, // 验证码错误
  ERR_CODE_NOT_REGISTERED: 1008, // 该手机号/邮箱未注册

  // 认证相关 (2000-2999)
  ERR_AUTH_ACCOUNT_NOT_FOUND: 2001, // 账号不存在
  ERR_AUTH_PASSWORD_WRONG: 2002, // 密码错误

  // 账号相关 (3000-3999)
  ERR_ACCOUNT_PHONE_OCCUPIED: 3001, // 手机号已被占用
  ERR_ACCOUNT_EMAIL_OCCUPIED: 3002, // 邮箱已被占用
  ERR_ACCOUNT_NO_CREDENTIAL: 3003, // 不能同时没有任何登录凭证

  // 店铺相关 (4000-4999)
  ERR_STORE_NO_PERMISSION: 4001, // 权限不足
  ERR_STORE_MEMBER_EXISTS: 4002, // 该账号已是店铺成员
  ERR_STORE_CANNOT_REMOVE_OWNER: 4003, // 不能移除店铺所有者
  ERR_STORE_NO_ACCESS: 4004, // 无权限访问该店铺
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

  // 验证码相关 (1000-1999)
  [ErrorCodes.ERR_CODE_TOO_FREQUENT]: '发送频率过快，请稍后再试',
  [ErrorCodes.ERR_CODE_TYPE_INVALID]: '验证码类型不支持',
  [ErrorCodes.ERR_CODE_ACCOUNT_EXISTS]: '该账号已存在',
  [ErrorCodes.ERR_CODE_ACCOUNT_NOT_FOUND]: '账号不存在',
  [ErrorCodes.ERR_CODE_INVALID_OR_EXPIRED]: '验证码无效或已过期',
  [ErrorCodes.ERR_CODE_MAX_ATTEMPTS]: '验证码错误次数超限，请重新获取',
  [ErrorCodes.ERR_CODE_WRONG]: '验证码错误',
  [ErrorCodes.ERR_CODE_NOT_REGISTERED]: '该手机号/邮箱未注册',

  // 认证相关 (2000-2999)
  [ErrorCodes.ERR_AUTH_ACCOUNT_NOT_FOUND]: '账号不存在',
  [ErrorCodes.ERR_AUTH_PASSWORD_WRONG]: '密码错误',

  // 账号相关 (3000-3999)
  [ErrorCodes.ERR_ACCOUNT_PHONE_OCCUPIED]: '手机号已被占用',
  [ErrorCodes.ERR_ACCOUNT_EMAIL_OCCUPIED]: '邮箱已被占用',
  [ErrorCodes.ERR_ACCOUNT_NO_CREDENTIAL]: '不能同时没有任何登录凭证',

  // 店铺相关 (4000-4999)
  [ErrorCodes.ERR_STORE_NO_PERMISSION]: '权限不足',
  [ErrorCodes.ERR_STORE_MEMBER_EXISTS]: '该账号已是店铺成员',
  [ErrorCodes.ERR_STORE_CANNOT_REMOVE_OWNER]: '不能移除店铺所有者',
  [ErrorCodes.ERR_STORE_NO_ACCESS]: '无权限访问该店铺',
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
