/**
 * Redis 模块
 *
 * 功能说明：
 * - 提供 Redis 服务
 * - 全局模块，只需导入一次
 *
 * 使用场景：
 * - AppModule 导入
 * - VerificationCodeModule 依赖
 */
import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';

@Global()
@Module({
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}
