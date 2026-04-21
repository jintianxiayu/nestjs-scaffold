/**
 * VerificationCode 模块
 *
 * 功能说明：
 * - 整合验证码控制器和服务
 * - 提供验证码发送和校验功能
 *
 * 模块依赖：
 * - MongooseModule - 数据库
 * - RedisModule - Redis 缓存
 */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { VerificationCodeController } from './verification-code.controller';
import { VerificationCodeService } from './verification-code.service';
import { VerificationCode, VerificationCodeSchema } from './schemas/verification-code.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: VerificationCode.name, schema: VerificationCodeSchema }])],
  controllers: [VerificationCodeController],
  providers: [VerificationCodeService],
  exports: [VerificationCodeService],
})
export class VerificationCodeModule {}
