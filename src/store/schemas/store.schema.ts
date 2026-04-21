/**
 * Store Schema - 店铺模型
 *
 * 功能说明：
 * - 定义店铺数据结构
 * - 商家注册时同时创建店铺
 * - 支持店铺状态管理
 *
 * 状态说明：
 * - pending: 待审核
 * - active: 正常营业
 * - suspended: 已停业/被封禁
 *
 * 使用场景：
 * - StoreService 进行店铺 CRUD 操作
 * - StoreMemberService 关联账号和店铺
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/** 店铺文档类型 */
export type StoreDocument = Store & Document;

/** 店铺状态枚举 */
export enum StoreStatus {
  /** 待审核 */
  PENDING = 'pending',
  /** 正常营业 */
  ACTIVE = 'active',
  /** 已停业/被封禁 */
  SUSPENDED = 'suspended',
}

/**
 * Store Schema
 *
 * 字段说明：
 * - name: 店铺名称
 * - logo: 店铺 Logo URL
 * - contact: 联系方式
 * - businessLicense: 营业执照号
 * - status: 店铺状态
 */
@Schema({ timestamps: true })
export class Store {
  /** 店铺名称 */
  @Prop({ required: true, type: String })
  name!: string;

  /** 店铺 Logo URL */
  @Prop({ type: String })
  logo?: string;

  /** 联系方式 */
  @Prop({ type: String })
  contact?: string;

  /** 营业执照号 */
  @Prop({ type: String })
  businessLicense?: string;

  /** 店铺状态 */
  @Prop({ type: String, enum: StoreStatus, default: StoreStatus.ACTIVE })
  status!: StoreStatus;
}

/** Store Schema 实例 */
export const StoreSchema = SchemaFactory.createForClass(Store);
