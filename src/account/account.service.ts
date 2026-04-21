/**
 * Account 服务
 *
 * 功能说明：
 * - 提供账号基础 CRUD 操作
 * - 支持按 username/phone/email 查找账号
 * - 支持账号绑定/解绑手机号或邮箱
 * - 支持检查账号是否存在
 *
 * 使用场景：
 * - AccountController 处理账号管理请求
 * - AuthService 进行账号验证
 */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';
import { Account, AccountDocument } from './schemas/account.schema';

/**
 * Account 服务
 */
@Injectable()
export class AccountService {
  constructor(
    @InjectModel(Account.name)
    private readonly accountModel: Model<AccountDocument>,
  ) {}

  /**
   * 创建账号
   *
   * @param accountData - 账号数据
   * @returns 创建的账号
   */
  async create(accountData: Partial<Account>): Promise<AccountDocument> {
    const account = new this.accountModel(accountData);
    return account.save();
  }

  /**
   * 根据 ID 查找账号
   *
   * @param id - 账号 ID
   * @returns 账号，不存在返回 null
   */
  async findById(id: string): Promise<AccountDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.accountModel.findById(id).exec();
  }

  /**
   * 根据账号密钥（username/phone/email）查找账号
   *
   * @param accountKey - 账号密钥
   * @returns 账号，不存在返回 null
   */
  async findByAccountKey(accountKey: string): Promise<AccountDocument | null> {
    return this.accountModel
      .findOne({
        $or: [{ username: accountKey }, { phone: accountKey }, { email: accountKey }],
      })
      .exec();
  }

  /**
   * 根据手机号查找账号
   *
   * @param phone - 手机号
   * @returns 账号，不存在返回 null
   */
  async findByPhone(phone: string): Promise<AccountDocument | null> {
    return this.accountModel.findOne({ phone }).exec();
  }

  /**
   * 根据邮箱查找账号
   *
   * @param email - 邮箱
   * @returns 账号，不存在返回 null
   */
  async findByEmail(email: string): Promise<AccountDocument | null> {
    return this.accountModel.findOne({ email }).exec();
  }

  /**
   * 检查账号是否存在
   *
   * @param accountKey - 账号密钥
   * @returns 是否存在
   */
  async exists(accountKey: string): Promise<boolean> {
    const account = await this.findByAccountKey(accountKey);
    return account !== null;
  }

  /**
   * 绑定手机号
   *
   * @param accountId - 账号 ID
   * @param phone - 手机号
   * @throws BusinessException 手机号已被占用时抛出
   */
  async bindPhone(accountId: string, phone: string): Promise<void> {
    // 检查手机号是否已被其他账号使用
    const existing = await this.findByPhone(phone);
    if (existing && existing._id.toString() !== accountId) {
      throw new BusinessException(ErrorCodes.ERR_ACCOUNT_PHONE_OCCUPIED, '手机号已被占用');
    }

    await this.accountModel.findByIdAndUpdate(accountId, {
      phone,
      phoneVerified: true,
    });
  }

  /**
   * 绑定邮箱
   *
   * @param accountId - 账号 ID
   * @param email - 邮箱
   * @throws BusinessException 邮箱已被占用时抛出
   */
  async bindEmail(accountId: string, email: string): Promise<void> {
    // 检查邮箱是否已被其他账号使用
    const existing = await this.findByEmail(email);
    if (existing && existing._id.toString() !== accountId) {
      throw new BusinessException(ErrorCodes.ERR_ACCOUNT_EMAIL_OCCUPIED, '邮箱已被占用');
    }

    await this.accountModel.findByIdAndUpdate(accountId, {
      email,
      emailVerified: true,
    });
  }

  /**
   * 解绑手机号
   *
   * @param accountId - 账号 ID
   * @throws BusinessException 不能同时没有任何登录凭证时抛出
   */
  async unbindPhone(accountId: string): Promise<void> {
    const account = await this.findById(accountId);
    if (!account) {
      throw new BusinessException(ErrorCodes.ERR_NOT_FOUND, '账号不存在');
    }

    // 检查是否有其他登录凭证
    if (!account.email && !account.username) {
      throw new BusinessException(
        ErrorCodes.ERR_ACCOUNT_NO_CREDENTIAL,
        '不能同时没有任何登录凭证，至少保留手机号、邮箱或用户名之一',
      );
    }

    await this.accountModel.findByIdAndUpdate(accountId, {
      phone: undefined,
      phoneVerified: false,
    });
  }

  /**
   * 解绑邮箱
   *
   * @param accountId - 账号 ID
   * @throws BusinessException 不能同时没有任何登录凭证时抛出
   */
  async unbindEmail(accountId: string): Promise<void> {
    const account = await this.findById(accountId);
    if (!account) {
      throw new BusinessException(ErrorCodes.ERR_NOT_FOUND, '账号不存在');
    }

    // 检查是否有其他登录凭证
    if (!account.phone && !account.username) {
      throw new BusinessException(
        ErrorCodes.ERR_ACCOUNT_NO_CREDENTIAL,
        '不能同时没有任何登录凭证，至少保留手机号、邮箱或用户名之一',
      );
    }

    await this.accountModel.findByIdAndUpdate(accountId, {
      email: undefined,
      emailVerified: false,
    });
  }

  /**
   * 更新最后登录时间
   *
   * @param accountId - 账号 ID
   */
  async updateLastLoginAt(accountId: string): Promise<void> {
    await this.accountModel.findByIdAndUpdate(accountId, {
      lastLoginAt: new Date(),
    });
  }

  /**
   * 设置密码
   *
   * @param accountId - 账号 ID
   * @param passwordHash - 密码哈希
   */
  async setPassword(accountId: string, passwordHash: string): Promise<void> {
    await this.accountModel.findByIdAndUpdate(accountId, {
      passwordHash,
    });
  }

  /**
   * 设置用户名
   *
   * @param accountId - 账号 ID
   * @param username - 用户名
   */
  async setUsername(accountId: string, username: string): Promise<void> {
    await this.accountModel.findByIdAndUpdate(accountId, {
      username,
    });
  }
}
