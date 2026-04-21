/**
 * VerificationCode 控制器
 *
 * 功能说明：
 * - 提供验证码发送和校验 HTTP 接口
 * - POST /api/auth/verification-codes/send - 发送验证码
 * - POST /api/auth/verification-codes/verify - 校验验证码
 *
 * 使用场景：
 * - 前端调用发送验证码
 * - 前端调用校验验证码
 */
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBadRequestResponse } from '@nestjs/swagger';
import { VerificationCodeService } from './verification-code.service';
import { SendCodeDto } from './dto/send-code.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';

/**
 * 验证码响应 DTO
 */
interface SendCodeResponse {
  /** 过期时间（秒） */
  expiresIn: number;
}

/**
 * 校验验证码响应 DTO
 */
interface VerifyCodeResponse {
  /** 临时令牌（用于后续登录/绑定操作） */
  tempToken: string;
}

@Controller('api/auth/verification-codes')
@ApiTags('VerificationCode')
export class VerificationCodeController {
  constructor(private readonly verificationCodeService: VerificationCodeService) {}

  /**
   * 发送验证码
   *
   * @param sendCodeDto - 发送验证码请求参数
   * @returns 过期时间
   */
  @Post('send')
  @ApiOperation({ summary: '发送验证码' })
  @ApiResponse({ status: 200, description: '发送成功，返回过期时间' })
  @ApiBadRequestResponse({ description: '参数校验失败或发送频率过高' })
  @HttpCode(HttpStatus.OK)
  async sendCode(@Body() sendCodeDto: SendCodeDto): Promise<SendCodeResponse> {
    const result = await this.verificationCodeService.sendCode(sendCodeDto.target, sendCodeDto.value, sendCodeDto.type);
    return result;
  }

  /**
   * 校验验证码
   *
   * @param verifyCodeDto - 校验验证码请求参数
   * @returns 临时令牌
   */
  @Post('verify')
  @ApiOperation({ summary: '校验验证码' })
  @ApiResponse({ status: 200, description: '校验成功，返回临时令牌' })
  @ApiBadRequestResponse({ description: '验证码错误或已过期' })
  @HttpCode(HttpStatus.OK)
  async verifyCode(@Body() verifyCodeDto: VerifyCodeDto): Promise<VerifyCodeResponse> {
    const result = await this.verificationCodeService.verifyCode(
      verifyCodeDto.target,
      verifyCodeDto.value,
      verifyCodeDto.code,
      verifyCodeDto.type,
    );
    return result;
  }
}
