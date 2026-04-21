/**
 * Auth 服务
 *
 * 功能说明：
 * - 提供完整的认证功能
 * - 支持密码登录/注册
 * - 支持验证码登录/注册
 * - 支持 Token 刷新和登出
 * - 支持密码加密
 *
 * Token 策略：
 * - Access Token：15 分钟有效期
 * - Refresh Token：7 天有效期
 *
 * 使用场景：
 * - AuthController 处理认证请求
 */
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';
import { AccountService } from '../account/account.service';
import { StoreService } from '../store/store.service';
import { StoreMemberService } from '../store-member/store-member.service';
import { VerificationCodeService } from '../verification-code/verification-code.service';
import { JWT_CONFIG } from './strategies/jwt.strategy';
import { AccountDocument } from '../account/schemas/account.schema';
import { StoreDocument } from '../store/schemas/store.schema';

/** Token payload */
interface TokenPayload {
  sub: string;
  type: 'access' | 'refresh';
}

/** 登录响应 */
interface LoginResponse {
  account: {
    id: string;
    username?: string;
    phone?: string;
    email?: string;
  };
  stores: Array<{
    id: string;
    name: string;
    role: string;
  }>;
  currentStore: {
    id: string;
    name: string;
  };
  accessToken: string;
  refreshToken: string;
}

/** 注册响应 */
interface RegisterResponse {
  account: {
    id: string;
    username?: string;
    phone?: string;
  };
  store: {
    id: string;
    name: string;
  };
  storeMember: {
    id: string;
    role: string;
  };
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  /** Bcrypt 盐值轮数 */
  private readonly SALT_ROUNDS = 10;

  constructor(
    private readonly accountService: AccountService,
    private readonly storeService: StoreService,
    private readonly storeMemberService: StoreMemberService,
    private readonly verificationCodeService: VerificationCodeService,
    private readonly jwtService: JwtService,
  ) {}

  async validatePassword(password: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  async generateAccessToken(accountId: string): Promise<string> {
    const payload: TokenPayload = { sub: accountId, type: 'access' };
    return this.jwtService.signAsync(payload, {
      secret: JWT_CONFIG.secret,
      expiresIn: JWT_CONFIG.accessTokenExpireInSeconds,
    });
  }

  async generateRefreshToken(accountId: string): Promise<string> {
    const payload: TokenPayload = { sub: accountId, type: 'refresh' };
    return this.jwtService.signAsync(payload, {
      secret: JWT_CONFIG.secret,
      expiresIn: JWT_CONFIG.refreshTokenExpireInSeconds,
    });
  }

  /** 并行生成 Access 和 Refresh Token */
  private async generateTokenPair(accountId: string): Promise<{ accessToken: string; refreshToken: string }> {
    const [accessToken, refreshToken] = await Promise.all([
      this.generateAccessToken(accountId),
      this.generateRefreshToken(accountId),
    ]);
    return { accessToken, refreshToken };
  }

  /** 将 StoreMember 映射为店铺响应格式 */
  private mapStoreMembersToStores(storeMembers: any[]): Array<{ id: string; name: string; role: string }> {
    return storeMembers.map((m) => {
      const storeDoc = m.storeId as unknown as StoreDocument;
      return {
        id: storeDoc._id?.toString() || m.storeId.toString(),
        name: storeDoc.name || '',
        role: m.role,
      };
    });
  }

  /** 构建登录响应 */
  private buildLoginResponse(
    account: AccountDocument,
    stores: Array<{ id: string; name: string; role: string }>,
    tokens: { accessToken: string; refreshToken: string },
  ): LoginResponse {
    return {
      account: {
        id: account._id.toString(),
        username: account.username,
        phone: account.phone,
        email: account.email,
      },
      stores,
      currentStore: stores[0] || { id: '', name: '' },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  /** 构建注册响应 */
  private buildRegisterResponse(
    account: AccountDocument,
    store: StoreDocument,
    storeMember: any,
    tokens: { accessToken: string; refreshToken: string },
  ): RegisterResponse {
    return {
      account: {
        id: account._id.toString(),
        username: account.username,
        phone: account.phone,
      },
      store: {
        id: store._id.toString(),
        name: store.name,
      },
      storeMember: {
        id: storeMember._id.toString(),
        role: storeMember.role,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async verifyRefreshToken(refreshToken: string): Promise<string> {
    try {
      const payload = await this.jwtService.verifyAsync<TokenPayload>(refreshToken, { secret: JWT_CONFIG.secret });
      if (payload.type !== 'refresh') {
        throw new BusinessException(ErrorCodes.ERR_UNAUTHORIZED, '无效的刷新令牌');
      }
      return payload.sub;
    } catch {
      throw new BusinessException(ErrorCodes.ERR_UNAUTHORIZED, '无效或已过期的刷新令牌');
    }
  }

  async loginByPassword(accountKey: string, password: string): Promise<LoginResponse> {
    const account = await this.accountService.findByAccountKey(accountKey);
    if (!account) {
      throw new BusinessException(ErrorCodes.ERR_AUTH_ACCOUNT_NOT_FOUND, '账号不存在');
    }

    const isValid = await this.validatePassword(password, account.passwordHash || '');
    if (!isValid) {
      throw new BusinessException(ErrorCodes.ERR_AUTH_PASSWORD_WRONG, '密码错误');
    }

    await this.accountService.updateLastLoginAt(account._id.toString());

    const [tokens, storeMembers] = await Promise.all([
      this.generateTokenPair(account._id.toString()),
      this.storeMemberService.findByAccount(account._id.toString()),
    ]);

    const stores = this.mapStoreMembersToStores(storeMembers);
    return this.buildLoginResponse(account, stores, tokens);
  }

  async loginByCode(tempTokenData: { target: string; value: string; type: string }): Promise<LoginResponse> {
    const account = await this.accountService.findByAccountKey(tempTokenData.value);
    if (!account) {
      throw new BusinessException(ErrorCodes.ERR_CODE_NOT_REGISTERED, '该手机号/邮箱未注册');
    }

    await this.accountService.updateLastLoginAt(account._id.toString());

    const [tokens, storeMembers] = await Promise.all([
      this.generateTokenPair(account._id.toString()),
      this.storeMemberService.findByAccount(account._id.toString()),
    ]);

    const stores = this.mapStoreMembersToStores(storeMembers);
    return this.buildLoginResponse(account, stores, tokens);
  }

  async registerByPassword(
    accountKey: string,
    password: string,
    username: string | undefined,
    storeName: string,
  ): Promise<RegisterResponse> {
    const existing = await this.accountService.findByAccountKey(accountKey);
    if (existing) {
      throw new BusinessException(ErrorCodes.ERR_CODE_ACCOUNT_EXISTS, '该账号已存在');
    }

    const passwordHash = await this.hashPassword(password);

    const account = await this.accountService.create({
      passwordHash,
      username,
    });

    if (accountKey.includes('@')) {
      await this.accountService.bindEmail(account._id.toString(), accountKey);
    } else if (/^\d+$/.test(accountKey)) {
      await this.accountService.bindPhone(account._id.toString(), accountKey);
    } else {
      await this.accountService.setUsername(account._id.toString(), accountKey);
    }

    const store = await this.storeService.create({ name: storeName });
    const storeMember = await this.storeMemberService.createOwner(store._id.toString(), account._id.toString());

    const tokens = await this.generateTokenPair(account._id.toString());
    return this.buildRegisterResponse(account, store, storeMember, tokens);
  }

  async registerByCode(
    tempTokenData: { target: string; value: string; type: string },
    password: string | undefined,
    username: string | undefined,
    storeName: string,
  ): Promise<RegisterResponse> {
    const { value } = tempTokenData;

    const existing = await this.accountService.findByAccountKey(value);
    if (existing) {
      throw new BusinessException(ErrorCodes.ERR_CODE_ACCOUNT_EXISTS, '该账号已存在');
    }

    const accountData: Partial<AccountDocument> = { username };
    if (tempTokenData.target === 'phone') {
      accountData.phone = value;
      accountData.phoneVerified = true;
    } else {
      accountData.email = value;
      accountData.emailVerified = true;
    }
    if (password) {
      accountData.passwordHash = await this.hashPassword(password);
    }

    const account = await this.accountService.create(accountData);

    const store = await this.storeService.create({ name: storeName });
    const storeMember = await this.storeMemberService.createOwner(store._id.toString(), account._id.toString());

    const tokens = await this.generateTokenPair(account._id.toString());
    return this.buildRegisterResponse(account, store, storeMember, tokens);
  }

  async refresh(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const accountId = await this.verifyRefreshToken(refreshToken);
    return this.generateTokenPair(accountId);
  }

  async validateByPassword(accountKey: string, password: string): Promise<AccountDocument | null> {
    const account = await this.accountService.findByAccountKey(accountKey);
    if (!account || !account.passwordHash) {
      return null;
    }

    const isValid = await this.validatePassword(password, account.passwordHash);
    return isValid ? account : null;
  }
}
