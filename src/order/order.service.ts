/**
 * Order 服务
 *
 * 功能说明：
 * - 提供订单基础 CRUD 操作
 * - 支持根据 ID 查询订单
 * - 支持创建订单
 *
 * 使用场景：
 * - OrderController 处理订单请求
 */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';

/**
 * Order 服务
 */
@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
  ) {}

  /**
   * 根据 ID 查找订单
   *
   * @param id - 订单 ID
   * @returns 订单，不存在则抛出异常
   */
  async getOrderById(id: string): Promise<OrderDocument> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
      throw new BusinessException(ErrorCodes.ERR_NOT_FOUND, '订单不存在');
    }
    return order;
  }

  /**
   * 创建订单
   *
   * @param createOrderDto - 创建订单参数
   * @returns 创建的订单
   */
  async createOrder(createOrderDto: CreateOrderDto): Promise<OrderDocument> {
    const order = new this.orderModel({
      userId: createOrderDto.userId.toString(),
      totalAmount: createOrderDto.totalAmount,
      status: OrderStatus.PENDING,
    });
    return order.save();
  }

  /**
   * 获取用户的所有订单
   *
   * @param userId - 用户 ID
   * @returns 订单列表
   */
  async findByUserId(userId: string): Promise<OrderDocument[]> {
    return this.orderModel.find({ userId }).exec();
  }
}
