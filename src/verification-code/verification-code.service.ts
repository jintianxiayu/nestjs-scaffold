/**
 * VerificationCode 服务
 *
 * 功能说明：
 * - 生成 6 位验证码
 * - 存储验证码到 Redis（5 分钟过期）
 * - 校验验证码
 * - 实现发送频率限制（1 分钟内不能重复发送）
 * - 实现错误次数限制（3 次错误后失效）
 *
 * 使用场景：
 * - 验证码发送接口
 * - 验证码校验接口
 * - 登录/注册/绑定/解绑流程
 */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { RedisService } from '@/common/redis/redis.service';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';
import {
  VerificationCode,
  VerificationCodeDocument,
  VerificationTarget,
  VerificationType,
} from './schemas/verification-code.schema';

/** Redis 验证码前缀 */
const VERIFICATION_CODE_PREFIX = 'verification_code:';
/** 发送频率限制前缀 */
const RATE_LIMIT_PREFIX = 'rate_limit:';
/** 验证码有效期（秒） */
const VERIFICATION_CODE_TTL = 300; // 5 分钟
/** 频率限制时间（秒） */
const RATE_LIMIT_TTL = 60; // 1 分钟
/** 最大错误次数 */
const MAX_ATTEMPTS = 3;
/** 验证码位数 */
const CODE_LENGTH = 6;

/**
 * 生成指定长度的随机数字验证码
 *
 * @param length - 验证码长度
 * @returns 随机数字字符串
 */
function generateCode(length: number): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');
}

@Injectable()
export class VerificationCodeService {
  constructor(
    @InjectModel(VerificationCode.name)
    private readonly verificationCodeModel: Model<VerificationCodeDocument>,
    private readonly redisService: RedisService,
  ) {}

  /**
   * 生成并发送验证码
   *
   * @param target - 目标类型（phone/email）
   * @param value - 手机号或邮箱地址
   * @param type - 验证码用途
   * @throws BusinessException 发送频率过快时抛出
   */
  async sendCode(target: VerificationTarget, value: string, type: VerificationType): Promise<{ expiresIn: number }> {
    // 检查发送频率
    const rateLimitKey = `${RATE_LIMIT_PREFIX}${target}:${value}:${type}`;
    const lastSend = await this.redisService.get(rateLimitKey);
    if (lastSend) {
      const ttl = await this.redisService.ttl(rateLimitKey);
      if (ttl > 0) {
        throw new BusinessException(ErrorCodes.ERR_CODE_TOO_FREQUENT, `发送频率过快，请 ${ttl} 秒后再试`);
      }
    }

    // 生成 6 位验证码
    const code = generateCode(CODE_LENGTH);

    // 存储验证码到 Redis
    const redisKey = `${VERIFICATION_CODE_PREFIX}${target}:${value}:${type}`;
    await this.redisService.set(redisKey, code, VERIFICATION_CODE_TTL);

    // 设置发送频率限制
    await this.redisService.set(rateLimitKey, '1', RATE_LIMIT_TTL);

    // TODO: 实际发送验证码（短信/邮件服务）

    return { expiresIn: VERIFICATION_CODE_TTL };
  }

  /**
   * 校验验证码
   *
   * @param target - 目标类型
   * @param value - 手机号或邮箱地址
   * @param code - 用户输入的验证码
   * @param type - 验证码用途
   * @returns 验证成功后返回 tempToken（简化处理，实际应返回加密令牌）
   * @throws BusinessException 验证码无效/已过期/错误次数超限/错误时抛出
   */
  async verifyCode(
    target: VerificationTarget,
    value: string,
    code: string,
    type: VerificationType,
  ): Promise<{ tempToken: string }> {
    const redisKey = `${VERIFICATION_CODE_PREFIX}${target}:${value}:${type}`;

    // 获取存储的验证码
    const storedCode = await this.redisService.get(redisKey);

    // 验证码不存在或已过期
    if (!storedCode) {
      throw new BusinessException(ErrorCodes.ERR_CODE_INVALID_OR_EXPIRED, '验证码无效或已过期');
    }

    // 获取错误次数
    const attemptsKey = `${redisKey}:attempts`;
    const attempts = parseInt((await this.redisService.get(attemptsKey)) || '0', 10);

    // 错误次数超限
    if (attempts >= MAX_ATTEMPTS) {
      // 删除验证码
      await this.redisService.del(redisKey);
      await this.redisService.del(attemptsKey);
      throw new BusinessException(ErrorCodes.ERR_CODE_MAX_ATTEMPTS, '验证码错误次数超限，请重新获取');
    }

    // 验证码错误
    if (storedCode !== code) {
      // 增加错误次数
      await this.redisService.set(attemptsKey, (attempts + 1).toString(), VERIFICATION_CODE_TTL);
      const remaining = MAX_ATTEMPTS - attempts - 1;
      throw new BusinessException(ErrorCodes.ERR_CODE_WRONG, `验证码错误，剩余 ${remaining} 次机会`);
    }

    // 验证成功，删除验证码（一次性使用）
    await this.redisService.del(redisKey);
    await this.redisService.del(attemptsKey);

    // 生成临时令牌（简化处理，实际应使用 JWT 或加密令牌）
    const tempToken = Buffer.from(`${target}:${value}:${type}:${Date.now()}`).toString('base64');

    return { tempToken };
  }

  /**
   * 检查验证码是否存在（用于判断账号是否已注册）
   *
   * @param target - 目标类型
   * @param value - 手机号或邮箱地址
   * @param type - 验证码用途
   * @returns 是否存在有效验证码
   */
  async hasValidCode(target: VerificationTarget, value: string, type: VerificationType): Promise<boolean> {
    const redisKey = `${VERIFICATION_CODE_PREFIX}${target}:${value}:${type}`;
    return this.redisService.exists(redisKey);
  }
}
