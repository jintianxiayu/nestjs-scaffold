/**
 * Account Schema - 账号模型
 *
 * 功能说明：
 * - 定义商家账号数据结构
 * - 支持用户名、手机号、邮箱三种登录凭证
 * - 密码可选（验证码登录时无密码）
 *
 * 索引设计：
 * - username/phone/email 使用 sparse 唯一索引，允许为 null 但唯一约束有效
 *
 * 使用场景：
 * - AccountService 进行账号 CRUD 操作
 * - 认证模块验证用户身份
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/** 账号文档类型 */
export type AccountDocument = Account & Document;

/**
 * Account Schema
 *
 * 字段说明：
 * - username: 用户名（可选，用于账号密码登录）
 * - phone: 手机号（可选，可用于登录）
 * - email: 邮箱（可选，可用于登录）
 * - passwordHash: 密码哈希（bcrypt 加密）
 * - phoneVerified: 手机号是否已验证
 * - emailVerified: 邮箱是否已验证
 * - lastLoginAt: 最后登录时间
 */
@Schema({ timestamps: true })
export class Account {
  /** 用户名（可选，用于账号密码登录） */
  @Prop({ type: String, sparse: true, unique: true })
  username?: string;

  /** 手机号（可选，可用于登录） */
  @Prop({ type: String, sparse: true, unique: true })
  phone?: string;

  /** 邮箱（可选，可用于登录） */
  @Prop({ type: String, sparse: true, unique: true })
  email?: string;

  /** 密码哈希（bcrypt 加密，可选） */
  @Prop({ type: String })
  passwordHash?: string;

  /** 手机号是否已验证 */
  @Prop({ default: false })
  phoneVerified?: boolean;

  /** 邮箱是否已验证 */
  @Prop({ default: false })
  emailVerified?: boolean;

  /** 最后登录时间 */
  @Prop({ type: Date })
  lastLoginAt?: Date;
}

/** Account Schema 实例 */
export const AccountSchema = SchemaFactory.createForClass(Account);

/** 创建索引 */
AccountSchema.index({ username: 1 }, { sparse: true, unique: true });
AccountSchema.index({ phone: 1 }, { sparse: true, unique: true });
AccountSchema.index({ email: 1 }, { sparse: true, unique: true });
