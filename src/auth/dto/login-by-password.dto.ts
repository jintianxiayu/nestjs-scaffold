/**
 * 密码登录 DTO
 *
 * 功能说明：
 * - 定义密码登录请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 密码登录请求
 */
export class LoginByPasswordDto {
  /** 账号密钥（用户名/手机号/邮箱） */
  @ApiProperty({ description: '账号密钥，支持用户名/手机号/邮箱' })
  @IsString()
  @IsNotEmpty({ message: 'accountKey 不能为空' })
  accountKey!: string;

  /** 密码 */
  @ApiProperty({ description: '密码' })
  @IsString()
  @IsNotEmpty({ message: 'password 不能为空' })
  password!: string;
}
