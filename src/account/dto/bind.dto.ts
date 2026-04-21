/**
 * 绑定手机号/邮箱 DTO
 *
 * 功能说明：
 * - 定义绑定请求参数
 * - 使用 class-validator 进行参数校验
 */
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VerificationTarget } from '../../verification-code/schemas/verification-code.schema';

/**
 * 绑定请求
 */
export class BindDto {
  /** 目标类型 */
  @ApiProperty({ enum: ['phone', 'email'], description: '绑定目标类型' })
  @IsEnum(VerificationTarget, { message: 'target 必须是 phone 或 email' })
  @IsNotEmpty({ message: 'target 不能为空' })
  target!: VerificationTarget;

  /** 手机号或邮箱地址 */
  @ApiProperty({ description: '手机号或邮箱地址' })
  @IsString()
  @IsNotEmpty({ message: 'value 不能为空' })
  value!: string;
}
