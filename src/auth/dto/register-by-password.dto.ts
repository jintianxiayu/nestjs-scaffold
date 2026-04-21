/**
 * 密码注册 DTO
 *
 * 功能说明：
 * - 定义密码注册请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 密码注册请求
 */
export class RegisterByPasswordDto {
  /** 账号密钥（用户名/手机号/邮箱） */
  @ApiProperty({ description: '账号密钥，支持用户名/手机号/邮箱' })
  @IsString()
  @IsNotEmpty({ message: 'accountKey 不能为空' })
  accountKey!: string;

  /** 密码（8位以上） */
  @ApiProperty({ description: '密码，最少 8 位' })
  @IsString()
  @MinLength(8, { message: '密码至少 8 位' })
  @IsNotEmpty({ message: 'password 不能为空' })
  password!: string;

  /** 用户名 */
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
