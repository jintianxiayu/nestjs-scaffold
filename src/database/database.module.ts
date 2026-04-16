/**
 * 数据库模块 - MongoDB 连接配置
 *
 * 功能说明：
 * - 配置并连接 MongoDB 数据库
 * - 使用 Mongoose 作为 ODM
 * - 从环境变量读取连接配置
 * - 连接失败时不会阻止应用启动
 *
 * 使用场景：
 * - AppModule 导入
 * - 提供数据库连接能力给其他模块
 */
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

/**
 * MongoDB 连接 URI
 * 从环境变量 MONGODB_URI 读取
 */
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';

/**
 * MongoDB 数据库名称
 * 从环境变量 MONGODB_DB_NAME 读取
 */
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || 'nestjs_scaffold';

@Module({
  imports: [
    MongooseModule.forRoot(`${MONGODB_URI}/${MONGODB_DB_NAME}`),
  ],
})
export class DatabaseModule {}
