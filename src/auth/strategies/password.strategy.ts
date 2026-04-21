/**
 * 密码策略
 *
 * 功能说明：
 * - 用于账号密码登录验证
 * - 支持 username/phone/email 登录
 *
 * 使用场景：
 * - PassportLocalStrategy（配合 passport-local）
 */
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service';

/**
 * 密码策略
 */
@Injectable()
export class PasswordStrategy extends PassportStrategy(Strategy, 'password') {
  constructor(private readonly authService: AuthService) {
    super({
      usernameField: 'accountKey',
      passwordField: 'password',
    });
  }

  /**
   * 验证账号密码
   *
   * @param accountKey - 账号密钥（username/phone/email）
   * @param password - 密码
   * @returns 用户对象
   */
  async validate(accountKey: string, password: string) {
    const user = await this.authService.validateByPassword(accountKey, password);
    if (!user) {
      throw new UnauthorizedException('账号或密码错误');
    }
    return user;
  }
}
