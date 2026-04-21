/**
 * Store 服务
 *
 * 功能说明：
 * - 提供店铺基础 CRUD 操作
 * - 支持切换当前店铺
 *
 * 使用场景：
 * - StoreController 处理店铺管理请求
 * - AuthService 返回用户店铺列表
 */
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Store, StoreDocument, StoreStatus } from './schemas/store.schema';

/**
 * Store 服务
 */
@Injectable()
export class StoreService {
  constructor(
    @InjectModel(Store.name)
    private readonly storeModel: Model<StoreDocument>,
  ) {}

  /**
   * 创建店铺
   *
   * @param storeData - 店铺数据
   * @returns 创建的店铺
   */
  async create(storeData: Partial<Store>): Promise<StoreDocument> {
    const store = new this.storeModel({
      ...storeData,
      status: storeData.status || StoreStatus.ACTIVE,
    });
    return store.save();
  }

  /**
   * 根据 ID 查找店铺
   *
   * @param id - 店铺 ID
   * @returns 店铺，不存在返回 null
   */
  async findById(id: string): Promise<StoreDocument | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.storeModel.findById(id).exec();
  }

  /**
   * 获取账号的所有店铺
   *
   * @param accountId - 账号 ID
   * @returns 店铺列表
   */
  async findByAccountId(accountId: string): Promise<StoreDocument[]> {
    // 这里需要通过 StoreMember 关联查询
    // 暂时返回空列表，实际通过 StoreMemberService 查询
    return [];
  }

  /**
   * 更新店铺信息
   *
   * @param id - 店铺 ID
   * @param updateData - 更新数据
   * @returns 更新后的店铺
   */
  async update(id: string, updateData: Partial<Store>): Promise<StoreDocument | null> {
    return this.storeModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  /**
   * 更新店铺状态
   *
   * @param id - 店铺 ID
   * @param status - 新状态
   * @returns 更新后的店铺
   */
  async updateStatus(id: string, status: StoreStatus): Promise<StoreDocument | null> {
    return this.storeModel.findByIdAndUpdate(id, { status }, { new: true }).exec();
  }
}
