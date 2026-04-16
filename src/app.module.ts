/**
 * 应用根模块
 *
 * 功能说明：
 * - 整合所有功能模块
 * - 配置全局中间件
 * - 提供应用的整体配置
 *
 * 模块依赖顺序：
 * 1. ConfigModule - 配置管理（其他模块可能依赖）
 * 2. LoggerModule - 日志系统
 * 3. TracingMiddleware - traceId 传播
 * 4. DatabaseModule - 数据库连接
 */
import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { LoggerModule } from './common/logger/logger.module';
import { TracingMiddleware } from './common/tracing/tracing.middleware';
import { DatabaseModule } from './database/database.module';
import { TestModule } from './test/test.module';

@Module({
  imports: [
    ConfigModule,
    LoggerModule,
    // DatabaseModule, // TODO: re-enable when MongoDB is available
    TestModule,
  ],
})
export class AppModule implements NestModule {
  /**
   * 配置中间件
   * 注册 TracingMiddleware 到所有路由
   *
   * @param consumer - 中间件消费者
   */
  configure(consumer: MiddlewareConsumer): void {
    // 应用 TracingMiddleware 到所有路由
    consumer.apply(TracingMiddleware).forRoutes('*');
  }
}
