/**
 * Mongoose 工具函数
 *
 * 功能说明：
 * - 提供 ObjectId 安全转换
 * - 提供通用查询辅助函数
 *
 * 使用场景：
 * - 需要将字符串 ID 转换为 ObjectId 的地方
 * - 需要进行 ID 有效性验证的地方
 */
import { Types, Model } from 'mongoose';

/**
 * 安全转换为 ObjectId
 * 如果 ID 无效或不可转换，返回 null
 *
 * @param id - ID 字符串
 * @returns ObjectId 或 null
 */
export function toObjectIdOrNull(id: string): Types.ObjectId | null {
  if (!id || !Types.ObjectId.isValid(id)) {
    return null;
  }
  return new Types.ObjectId(id);
}

/**
 * 安全转换为 ObjectId，转换失败时抛出错误
 *
 * @param id - ID 字符串
 * @throws 如果 ID 无效
 * @returns ObjectId
 */
export function toObjectId(id: string): Types.ObjectId {
  if (!id || !Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ObjectId: ${id}`);
  }
  return new Types.ObjectId(id);
}

/**
 * 安全查询单个文档
 * 如果 ID 无效直接返回 null，不查询数据库
 *
 * @param model - Mongoose 模型
 * @param id - 文档 ID
 * @returns 文档或 null
 */
export async function findByIdSafe<T>(model: Model<T>, id: string): Promise<T | null> {
  if (!Types.ObjectId.isValid(id)) {
    return null;
  }
  return model.findById(id).exec();
}
