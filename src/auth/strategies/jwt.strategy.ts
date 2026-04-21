/**
 * JWT 策略
 *
 * 功能说明：
 * - 验证 JWT Access Token
 * - 从 token 中提取用户信息
 * - 验证通过后将用户信息挂载到 request 对象
 *
 * 使用场景：
 * - JwtAuthGuard 保护需要认证的接口
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AccountService } from '../../account/account.service';

/** JWT 配置 */
const JWT_CONFIG = {
  secret: process.env.JWT_SECRET || 'your-secret-key',
  accessTokenExpireInSeconds: 15 * 60, // 15 minutes
  refreshTokenExpireInSeconds: 7 * 24 * 60 * 60, // 7 days
};

/** JWT Payload */
interface JwtPayload {
  sub: string; // 账号 ID
  type: 'access' | 'refresh';
}

/**
 * JWT 策略
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly accountService: AccountService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_CONFIG.secret,
    });
  }

  /**
   * 验证 JWT 并返回用户
   *
   * @param payload - JWT payload
   * @returns 用户对象
   */
  async validate(payload: JwtPayload) {
    if (payload.type !== 'access') {
      throw new UnauthorizedException('无效的访问令牌');
    }

    const account = await this.accountService.findById(payload.sub);
    if (!account) {
      throw new UnauthorizedException('账号不存在');
    }

    return account;
  }
}

export { JWT_CONFIG };
