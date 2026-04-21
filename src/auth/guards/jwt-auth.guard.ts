/**
 * JWT 认证守卫
 *
 * 功能说明：
 * - 验证请求是否携带有效的 JWT Access Token
 * - 使用 Passport 的 jwt-strategy
 *
 * 使用场景：
 * - 保护需要认证的 API 接口
 */
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JWT 认证守卫
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  /**
   * 可以在这里添加额外的验证逻辑
   */
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }
}
