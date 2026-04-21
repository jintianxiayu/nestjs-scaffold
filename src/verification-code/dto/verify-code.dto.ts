/**
 * 校验验证码 DTO
 *
 * 功能说明：
 * - 定义校验验证码请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsEnum, IsNotEmpty, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VerificationTarget, VerificationType } from '../schemas/verification-code.schema';

/**
 * 校验验证码请求
 */
export class VerifyCodeDto {
  /** 目标类型 */
  @ApiProperty({ enum: ['phone', 'email'], description: '校验目标类型' })
  @IsEnum(VerificationTarget, { message: 'target 必须是 phone 或 email' })
  @IsNotEmpty({ message: 'target 不能为空' })
  target!: VerificationTarget;

  /** 手机号或邮箱地址 */
  @ApiProperty({ description: '手机号或邮箱地址' })
  @IsString()
  @IsNotEmpty({ message: 'value 不能为空' })
  value!: string;

  /** 6 位验证码 */
  @ApiProperty({ description: '6 位验证码', minLength: 6, maxLength: 6 })
  @IsString()
  @Length(6, 6, { message: '验证码必须是 6 位' })
  @IsNotEmpty({ message: 'code 不能为空' })
  code!: string;

  /** 验证码用途 */
  @ApiProperty({ enum: ['login', 'register', 'bind', 'unbind'], description: '验证码用途' })
  @IsEnum(VerificationType, { message: 'type 必须是 login/register/bind/unbind' })
  @IsNotEmpty({ message: 'type 不能为空' })
  type!: VerificationType;
}
