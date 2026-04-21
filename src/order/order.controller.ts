/**
 * Order 控制器
 *
 * 功能说明：
 * - 提供订单管理 HTTP 接口
 * - GET /orders/:id - 根据 ID 获取订单
 * - POST /orders - 创建订单
 *
 * 认证说明：
 * - 所有接口需要 JWT 认证
 *
 * 使用场景：
 * - 前端订单管理
 */
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';

/**
 * Order 控制器
 */
@ApiTags('Order')
@Controller('api/orders')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  /**
   * 获取订单详情
   *
   * @param id - 订单 ID
   * @returns 订单信息
   */
  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取订单详情' })
  @ApiResponse({ status: 200, description: '订单信息' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @ApiBadRequestResponse({ description: '订单不存在' })
  async getOrderById(@Param('id') id: string): Promise<{
    id: string;
    userId: string;
    totalAmount: number;
    status: string;
    createdAt: Date;
  }> {
    const order = await this.orderService.getOrderById(id);
    return {
      id: order._id.toString(),
      userId: order.userId,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
    };
  }

  /**
   * 创建订单
   *
   * @param createOrderDto - 创建订单参数
   * @returns 创建的订单信息
   */
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: '创建订单' })
  @ApiResponse({ status: 201, description: '订单创建成功' })
  @ApiUnauthorizedResponse({ description: '未登录或 token 无效' })
  @ApiBadRequestResponse({ description: '参数错误' })
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() createOrderDto: CreateOrderDto): Promise<{
    id: string;
    userId: string;
    totalAmount: number;
    status: string;
    createdAt: Date;
  }> {
    const order = await this.orderService.createOrder(createOrderDto);
    return {
      id: order._id.toString(),
      userId: order.userId,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
    };
  }
}
