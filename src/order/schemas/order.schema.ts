/**
 * Order Schema - 订单模型
 *
 * 功能说明：
 * - 定义订单数据结构
 * - 记录用户下单信息
 * - 支持订单状态管理
 *
 * 状态说明：
 * - pending: 待支付
 * - paid: 已支付
 * - cancelled: 已取消
 * - refunded: 已退款
 *
 * 使用场景：
 * - OrderService 进行订单 CRUD 操作
 * - OrderController 处理订单请求
 */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/** 订单文档类型 */
export type OrderDocument = Order & Document;

/** 订单状态枚举 */
export enum OrderStatus {
  /** 待支付 */
  PENDING = 'pending',
  /** 已支付 */
  PAID = 'paid',
  /** 已取消 */
  CANCELLED = 'cancelled',
  /** 已退款 */
  REFUNDED = 'refunded',
}

/**
 * Order Schema
 *
 * 字段说明：
 * - userId: 用户 ID
 * - totalAmount: 订单总金额
 * - status: 订单状态
 * - createdAt: 创建时间
 */
@Schema({ timestamps: true })
export class Order {
  /** 用户 ID */
  @Prop({ required: true, type: String })
  userId!: string;

  /** 订单总金额 */
  @Prop({ required: true, type: Number })
  totalAmount!: number;

  /** 订单状态 */
  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.PENDING })
  status!: OrderStatus;

  /** 创建时间 */
  @Prop({ type: Date, default: Date.now })
  createdAt!: Date;
}

/** Order Schema 实例 */
export const OrderSchema = SchemaFactory.createForClass(Order);
