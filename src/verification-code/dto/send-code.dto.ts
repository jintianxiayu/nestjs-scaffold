/**
 * 发送验证码 DTO
 *
 * 功能说明：
 * - 定义发送验证码请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VerificationTarget, VerificationType } from '../schemas/verification-code.schema';

/**
 * 发送验证码请求
 */
export class SendCodeDto {
  /** 目标类型 */
  @ApiProperty({ enum: ['phone', 'email'], description: '发送目标类型' })
  @IsEnum(VerificationTarget, { message: 'target 必须是 phone 或 email' })
  @IsNotEmpty({ message: 'target 不能为空' })
  target!: VerificationTarget;

  /** 手机号或邮箱地址 */
  @ApiProperty({ description: '手机号或邮箱地址' })
  @IsString()
  @IsNotEmpty({ message: 'value 不能为空' })
  value!: string;

  /** 验证码用途 */
  @ApiProperty({ enum: ['login', 'register', 'bind', 'unbind'], description: '验证码用途' })
  @IsEnum(VerificationType, { message: 'type 必须是 login/register/bind/unbind' })
  @IsNotEmpty({ message: 'type 不能为空' })
  type!: VerificationType;
}
