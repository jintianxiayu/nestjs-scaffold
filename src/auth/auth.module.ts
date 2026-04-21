/**
 * Auth 模块
 *
 * 功能说明：
 * - 整合认证控制器和服务
 * - 提供完整的认证功能
 *
 * 模块依赖：
 * - JwtModule - JWT 服务
 * - AccountModule - 账号服务
 * - StoreModule - 店铺服务
 * - StoreMemberModule - 店铺成员服务
 * - VerificationCodeModule - 验证码服务
 */
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy, JWT_CONFIG } from './strategies/jwt.strategy';
import { PasswordStrategy } from './strategies/password.strategy';
import { AccountModule } from '../account/account.module';
import { StoreModule } from '../store/store.module';
import { StoreMemberModule } from '../store-member/store-member.module';
import { VerificationCodeModule } from '../verification-code/verification-code.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: JWT_CONFIG.secret,
      signOptions: { expiresIn: JWT_CONFIG.accessTokenExpireInSeconds },
    }),
    AccountModule,
    StoreModule,
    StoreMemberModule,
    VerificationCodeModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, PasswordStrategy],
  exports: [AuthService],
})
export class AuthModule {}
