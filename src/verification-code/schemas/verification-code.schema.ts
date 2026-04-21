/**
 * VerificationCode Schema - 验证码模型
 *
 * 功能说明：
 * - 存储验证码发送记录
 * - 支持手机号/邮箱验证码
 * - 支持 login/register/bind/unbind 四种场景
 *
 * 索引设计：
 * - target + value + type 复合索引，用于查找特定验证码
 * - expiresAt TTL 索引，MongoDB 自动清理过期验证码
 *
 * 使用场景：
 * - VerificationCodeService 生成和校验验证码
 * - 频率限制和错误次数限制
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/** 验证码文档类型 */
export type VerificationCodeDocument = VerificationCode & Document;

/** 验证码目标类型 */
export enum VerificationTarget {
  /** 手机号 */
  PHONE = 'phone',
  /** 邮箱 */
  EMAIL = 'email',
}

/** 验证码类型 */
export enum VerificationType {
  /** 登录 */
  LOGIN = 'login',
  /** 注册 */
  REGISTER = 'register',
  /** 绑定 */
  BIND = 'bind',
  /** 解绑 */
  UNBIND = 'unbind',
}

/**
 * VerificationCode Schema
 *
 * 字段说明：
 * - target: 目标类型（phone/email）
 * - value: 手机号或邮箱地址
 * - code: 验证码（加密存储）
 * - type: 验证码用途
 * - expiresAt: 过期时间（5 分钟后）
 * - attempts: 错误次数
 * - verified: 是否已验证
 */
@Schema({ timestamps: true })
export class VerificationCode {
  /** 目标类型 */
  @Prop({ type: String, enum: VerificationTarget, required: true })
  target!: VerificationTarget;

  /** 手机号或邮箱地址 */
  @Prop({ type: String, required: true })
  value!: string;

  /** 验证码 */
  @Prop({ type: String, required: true })
  code!: string;

  /** 验证码用途 */
  @Prop({ type: String, enum: VerificationType, required: true })
  type!: VerificationType;

  /** 过期时间 */
  @Prop({ type: Date, required: true })
  expiresAt!: Date;

  /** 错误次数 */
  @Prop({ default: 0 })
  attempts?: number;

  /** 是否已验证 */
  @Prop({ default: false })
  verified?: boolean;
}

/** VerificationCode Schema 实例 */
export const VerificationCodeSchema = SchemaFactory.createForClass(VerificationCode);

/** 复合索引：target + value + type */
VerificationCodeSchema.index({ target: 1, value: 1, type: 1 });

/** TTL 索引：自动清理过期验证码 */
VerificationCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
