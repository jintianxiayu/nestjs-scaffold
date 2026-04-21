/**
 * StoreMember 服务
 *
 * 功能说明：
 * - 提供店铺成员管理功能
 * - 支持添加、移除成员
 * - 支持权限校验
 *
 * 权限规则：
 * - owner 可移除 admin/staff，可添加 admin/staff
 * - admin 可移除 staff，可添加 staff
 * - staff 没有任何管理权限
 *
 * 使用场景：
 * - StoreMemberController 处理成员管理请求
 */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BusinessException } from '@/common/exception/business.exception';
import { ErrorCodes } from '@/common/exception/error-codes';
import { StoreMember, StoreMemberDocument, StoreMemberRole } from './schemas/store-member.schema';
import { StoreService } from '../store/store.service';
import { AccountService } from '../account/account.service';
import { toObjectIdOrNull } from '@/common/utils/mongoose.util';

/**
 * StoreMember 服务
 */
@Injectable()
export class StoreMemberService {
  constructor(
    @InjectModel(StoreMember.name)
    private readonly storeMemberModel: Model<StoreMemberDocument>,
    private readonly storeService: StoreService,
    private readonly accountService: AccountService,
  ) {}

  /**
   * 添加店铺成员
   *
   * @param storeId - 店铺 ID
   * @param accountKey - 被添加账号（手机号/邮箱/用户名）
   * @param role - 角色（admin/staff）
   * @param createdBy - 创建人账号 ID
   * @returns 成员信息
   * @throws BusinessException 权限不足或账号已是成员时抛出
   */
  async addMember(
    storeId: string,
    accountKey: string,
    role: StoreMemberRole,
    createdBy: string,
  ): Promise<{ memberId: string; role: StoreMemberRole }> {
    // 检查创建人权限
    const creatorRole = await this.getMemberRole(createdBy, storeId);
    if (!creatorRole || creatorRole === StoreMemberRole.STAFF) {
      throw new BusinessException(ErrorCodes.ERR_STORE_NO_PERMISSION, '权限不足');
    }

    // admin 只能添加 staff
    if (creatorRole === StoreMemberRole.ADMIN && role === StoreMemberRole.ADMIN) {
      throw new BusinessException(ErrorCodes.ERR_STORE_NO_PERMISSION, '权限不足');
    }

    // 查找账号
    const account = await this.accountService.findByAccountKey(accountKey);
    if (!account) {
      throw new BusinessException(ErrorCodes.ERR_CODE_ACCOUNT_NOT_FOUND, '账号不存在');
    }

    // 检查是否已是成员
    const existing = await this.findByAccountAndStore(account._id.toString(), storeId);
    if (existing) {
      throw new BusinessException(ErrorCodes.ERR_STORE_MEMBER_EXISTS, '该账号已是店铺成员');
    }

    // 创建成员
    const storeIdObj = toObjectIdOrNull(storeId);
    if (!storeIdObj) {
      throw new BusinessException(ErrorCodes.ERR_NOT_FOUND, '店铺不存在');
    }
    const createdByObj = toObjectIdOrNull(createdBy);
    if (!createdByObj) {
      throw new BusinessException(ErrorCodes.ERR_NOT_FOUND, '账号不存在');
    }
    const member = new this.storeMemberModel({
      accountId: account._id,
      storeId: storeIdObj,
      role,
      createdBy: createdByObj,
    });
    await member.save();

    return { memberId: member._id.toString(), role };
  }

  /**
   * 移除店铺成员
   *
   * @param memberId - 成员 ID
   * @param operatorId - 操作人账号 ID
   * @throws BusinessException 权限不足或不能移除 owner 时抛出
   */
  async removeMember(memberId: string, operatorId: string): Promise<void> {
    const member = await this.storeMemberModel.findById(memberId).exec();
    if (!member) {
      throw new BusinessException(ErrorCodes.ERR_NOT_FOUND, '成员不存在');
    }

    // 不能移除 owner
    if (member.role === StoreMemberRole.OWNER) {
      throw new BusinessException(ErrorCodes.ERR_STORE_CANNOT_REMOVE_OWNER, '不能移除店铺所有者');
    }

    // 检查操作人权限
    const operatorRole = await this.getMemberRole(operatorId, member.storeId.toString());
    if (operatorRole === StoreMemberRole.STAFF) {
      throw new BusinessException(ErrorCodes.ERR_STORE_NO_PERMISSION, '权限不足');
    }

    // admin 只能移除 staff
    if (operatorRole === StoreMemberRole.ADMIN && member.role === StoreMemberRole.ADMIN) {
      throw new BusinessException(ErrorCodes.ERR_STORE_NO_PERMISSION, '权限不足');
    }

    await this.storeMemberModel.findByIdAndDelete(memberId).exec();
  }

  /**
   * 获取店铺成员列表
   *
   * @param storeId - 店铺 ID
   * @returns 成员列表（含账号信息）
   */
  async getMembers(storeId: string): Promise<StoreMember[]> {
    const storeIdObj = toObjectIdOrNull(storeId);
    if (!storeIdObj) {
      return [];
    }
    return this.storeMemberModel.find({ storeId: storeIdObj }).populate('accountId').exec();
  }

  /**
   * 获取成员角色
   *
   * @param accountId - 账号 ID
   * @param storeId - 店铺 ID
   * @returns 角色，不存在返回 null
   */
  async getMemberRole(accountId: string, storeId: string): Promise<StoreMemberRole | null> {
    const accountIdObj = toObjectIdOrNull(accountId);
    const storeIdObj = toObjectIdOrNull(storeId);
    if (!accountIdObj || !storeIdObj) {
      return null;
    }
    const member = await this.storeMemberModel
      .findOne({
        accountId: accountIdObj,
        storeId: storeIdObj,
      })
      .exec();
    return member?.role || null;
  }

  /**
   * 检查账号是否为店铺成员
   *
   * @param accountId - 账号 ID
   * @param storeId - 店铺 ID
   * @returns 是否为成员
   */
  async isMember(accountId: string, storeId: string): Promise<boolean> {
    const member = await this.findByAccountAndStore(accountId, storeId);
    return member !== null;
  }

  /**
   * 获取账号的所有店铺成员关系
   *
   * @param accountId - 账号 ID
   * @returns 成员关系列表
   */
  async findByAccount(accountId: string): Promise<StoreMemberDocument[]> {
    const accountIdObj = toObjectIdOrNull(accountId);
    if (!accountIdObj) {
      return [];
    }
    return this.storeMemberModel.find({ accountId: accountIdObj }).populate('storeId').exec();
  }

  /**
   * 创建店铺时自动添加 owner
   *
   * @param storeId - 店铺 ID
   * @param accountId - 账号 ID
   * @returns 创建的成员
   */
  async createOwner(storeId: string, accountId: string): Promise<StoreMemberDocument> {
    const storeIdObj = toObjectIdOrNull(storeId);
    const accountIdObj = toObjectIdOrNull(accountId);
    if (!storeIdObj || !accountIdObj) {
      throw new BusinessException(ErrorCodes.ERR_INTERNAL_SERVER, '创建店铺成员失败');
    }
    const member = new this.storeMemberModel({
      accountId: accountIdObj,
      storeId: storeIdObj,
      role: StoreMemberRole.OWNER,
    });
    return member.save();
  }

  /**
   * 根据账号和店铺查找成员
   */
  private async findByAccountAndStore(accountId: string, storeId: string): Promise<StoreMemberDocument | null> {
    const accountIdObj = toObjectIdOrNull(accountId);
    const storeIdObj = toObjectIdOrNull(storeId);
    if (!accountIdObj || !storeIdObj) {
      return null;
    }
    return this.storeMemberModel
      .findOne({
        accountId: accountIdObj,
        storeId: storeIdObj,
      })
      .exec();
  }
}
