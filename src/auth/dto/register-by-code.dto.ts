/**
 * 验证码注册 DTO
 *
 * 功能说明：
 * - 定义验证码注册请求参数
 * - 需要 tempToken 验证（通过 Header X-Temp-Token）
 * - 使用 class-validator 进行参数校验
 */
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 验证码注册请求
 */
export class RegisterByCodeDto {
  /** 密码（可选） */
  @ApiProperty({ description: '密码（可选）', required: false })
  @IsString()
  @IsOptional()
  password?: string;

  /** 用户名（可选） */
  @ApiProperty({ description: '用户名（可选）', required: false })
  @IsString()
  @IsOptional()
  username?: string;

  /** 店铺名称 */
  @ApiProperty({ description: '店铺名称' })
  @IsString()
  @IsNotEmpty({ message: 'storeName 不能为空' })
  storeName!: string;
}
