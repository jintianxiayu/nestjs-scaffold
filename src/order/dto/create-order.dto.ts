/**
 * 创建订单 DTO
 *
 * 功能说明：
 * - 定义创建订单的参数
 * - 使用 class-validator 进行参数校验
 *
 * 使用场景：
 * - POST /orders 接口请求体
 */
import { IsNumber, IsPositive, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建订单参数
 */
export class CreateOrderDto {
  /** 用户 ID */
  @ApiProperty({ description: '用户 ID' })
  @IsNumber()
  @IsPositive()
  userId!: number;

  /** 订单总金额 */
  @ApiProperty({ description: '订单总金额' })
  @IsNumber()
  @Min(0.01, { message: '订单金额必须大于 0' })
  totalAmount!: number;
}
