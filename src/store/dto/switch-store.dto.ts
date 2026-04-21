/**
 * 切换店铺 DTO
 *
 * 功能说明：
 * - 定义切换店铺请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 切换店铺请求
 */
export class SwitchStoreDto {
  /** 目标店铺 ID */
  @ApiProperty({ description: '目标店铺 ID' })
  @IsString()
  @IsNotEmpty({ message: 'storeId 不能为空' })
  storeId!: string;
}
