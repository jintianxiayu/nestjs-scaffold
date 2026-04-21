/**
 * StoreMember Schema - 店铺成员模型
 *
 * 功能说明：
 * - 定义账号与店铺的绑定关系
 * - 支持 owner/admin/staff 三种角色
 * - accountId + storeId 联合唯一约束
 *
 * 角色说明：
 * - owner: 店铺所有者，拥有最高权限
 * - admin: 管理员，可管理 staff
 * - staff: 普通员工，仅能查看和基础操作
 *
 * 使用场景：
 * - StoreMemberService 进行成员管理
 * - 权限校验时判断用户角色
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

/** 店铺成员文档类型 */
export type StoreMemberDocument = StoreMember & Document;

/** 店铺成员角色枚举 */
export enum StoreMemberRole {
  /** 店铺所有者 */
  OWNER = 'owner',
  /** 管理员 */
  ADMIN = 'admin',
  /** 普通员工 */
  STAFF = 'staff',
}

/**
 * StoreMember Schema
 *
 * 字段说明：
 * - accountId: 关联的账号 ID
 * - storeId: 关联的店铺 ID
 * - role: 成员角色
 * - createdBy: 创建人账号 ID
 */
@Schema({ timestamps: true })
export class StoreMember {
  /** 关联的账号 ID */
  @Prop({ type: Types.ObjectId, ref: 'Account', required: true })
  accountId!: Types.ObjectId;

  /** 关联的店铺 ID */
  @Prop({ type: Types.ObjectId, ref: 'Store', required: true })
  storeId!: Types.ObjectId;

  /** 成员角色 */
  @Prop({ type: String, enum: StoreMemberRole, required: true })
  role!: StoreMemberRole;

  /** 创建人账号 ID */
  @Prop({ type: Types.ObjectId, ref: 'Account' })
  createdBy?: Types.ObjectId;
}

/** StoreMember Schema 实例 */
export const StoreMemberSchema = SchemaFactory.createForClass(StoreMember);

/** 联合唯一索引：accountId + storeId */
StoreMemberSchema.index({ accountId: 1, storeId: 1 }, { unique: true });
