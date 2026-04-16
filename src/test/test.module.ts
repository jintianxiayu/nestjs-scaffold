/**
 * 测试模块
 *
 * 功能说明：
 * - 组织测试控制器
 * - 提供集成测试接口
 *
 * 使用场景：
 * - AppModule 导入
 */
import { Module } from '@nestjs/common';
import { TestController } from './test.controller';

@Module({
  controllers: [TestController],
})
export class TestModule {}
