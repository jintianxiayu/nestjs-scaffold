/**
 * Store 模块
 *
 * 功能说明：
 * - 整合店铺控制器和服务
 * - 提供店铺管理功能
 *
 * 模块依赖：
 * - MongooseModule - 数据库
 */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StoreController } from './store.controller';
import { StoreService } from './store.service';
import { Store, StoreSchema } from './schemas/store.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Store.name, schema: StoreSchema }])],
  controllers: [StoreController],
  providers: [StoreService],
  exports: [StoreService],
})
export class StoreModule {}
