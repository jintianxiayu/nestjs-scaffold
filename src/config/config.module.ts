/**
 * 配置模块
 *
 * 功能说明：
 * - 提供 NestJS 全局配置管理能力
 * - 使用 js-yaml 从 config.yaml 加载配置
 * - 支持在应用启动时注入配置
 *
 * 使用场景：
 * - AppModule 导入，作为全局配置提供者
 * - LoggerModule、DatabaseModule 等模块依赖此模块获取配置
 */
import { Module, Global } from '@nestjs/common';
import { loadConfiguration } from './configuration';

@Global()
@Module({
  providers: [
    {
      provide: 'APP_CONFIG',
      useFactory: () => loadConfiguration(),
    },
  ],
  exports: ['APP_CONFIG'],
})
export class ConfigModule {}
