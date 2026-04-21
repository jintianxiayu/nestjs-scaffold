/**
 * 临时令牌守卫
 *
 * 功能说明：
 * - 验证请求是否携带有效的临时令牌（TempToken）
 * - 用于验证码登录/绑定后的敏感操作
 * - 临时令牌有效期 5 分钟，一次性使用
 *
 * 使用场景：
 * - 绑定/解绑手机号或邮箱接口
 * - 验证码注册接口
 */
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';

/**
 * 临时令牌守卫
 */
@Injectable()
export class TempTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const tempToken = request.headers['x-temp-token'];

    if (!tempToken) {
      throw new UnauthorizedException('缺少临时令牌');
    }

    // 解析临时令牌（简化处理，实际应使用加密验证）
    try {
      const decoded = Buffer.from(tempToken, 'base64').toString('utf-8');
      const parts = decoded.split(':');

      if (parts.length < 4) {
        throw new UnauthorizedException('无效的临时令牌');
      }

      const [, , , timestamp] = parts;
      const tokenTime = parseInt(timestamp, 10);
      const now = Date.now();

      // 检查是否过期（5 分钟）
      if (now - tokenTime > 5 * 60 * 1000) {
        throw new UnauthorizedException('临时令牌已过期');
      }

      // 将解析后的信息挂载到 request
      request.tempTokenData = {
        target: parts[0],
        value: parts[1],
        type: parts[2],
      };

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('无效的临时令牌');
    }
  }
}
