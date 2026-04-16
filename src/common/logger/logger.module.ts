/**
 * Logger 模块
 *
 * 功能说明：
 * - 提供 Winston 日志系统
 * - 导出 LoggerFactory 用于获取 logger 实例
 * - 全局模块，应用启动时自动加载
 *
 * 使用场景：
 * - AppModule 导入
 * - 其他模块通过 LoggerFactory.getLogger() 使用日志功能
 */
import { Module, Global } from '@nestjs/common';
import { LoggerService } from './logger.service';

@Global()
@Module({
  providers: [LoggerService],
  exports: [LoggerService],
})
export class LoggerModule {}
