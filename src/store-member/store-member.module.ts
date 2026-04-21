/**
 * StoreMember 模块
 *
 * 功能说明：
 * - 整合店铺成员控制器和服务
 * - 提供店铺成员管理功能
 *
 * 模块依赖：
 * - MongooseModule - 数据库
 * - StoreModule - 店铺服务
 * - AccountModule - 账号服务
 */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StoreMemberController } from './store-member.controller';
import { StoreMemberService } from './store-member.service';
import { StoreMember, StoreMemberSchema } from './schemas/store-member.schema';
import { StoreModule } from '../store/store.module';
import { AccountModule } from '../account/account.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: StoreMember.name, schema: StoreMemberSchema }]),
    StoreModule,
    AccountModule,
  ],
  controllers: [StoreMemberController],
  providers: [StoreMemberService],
  exports: [StoreMemberService],
})
export class StoreMemberModule {}
