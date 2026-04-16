/**
 * 业务异常类
 *
 * 功能说明：
 * - 用于抛出业务逻辑相关的异常
 * - 支持自定义错误码和错误消息
 * - 自动设置异常名称为 'BusinessException'
 *
 * 使用场景：
 * - Service 层抛出业务异常
 * - 替代直接 throw new Error()
 *
 * @example
 * throw new BusinessException(40401, '用户不存在');
 */
export class BusinessException extends Error {
  /**
   * 错误码
   * 格式为 XYYZZZ
   */
  public readonly code: number;

  /**
   * 错误消息
   */
  public readonly message: string;

  constructor(code: number, message: string) {
    super(message);
    this.name = 'BusinessException';
    this.code = code;
    this.message = message;

    // 设置原型以便 instanceof 正常工作
    Object.setPrototypeOf(this, BusinessException.prototype);
  }
}
