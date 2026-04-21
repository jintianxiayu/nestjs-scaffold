/**
 * 刷新令牌 DTO
 *
 * 功能说明：
 * - 定义刷新令牌请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 刷新令牌请求
 */
export class RefreshTokenDto {
  /** 刷新令牌 */
  @ApiProperty({ description: '刷新令牌' })
  @IsString()
  @IsNotEmpty({ message: 'refreshToken 不能为空' })
  refreshToken!: string;
}
