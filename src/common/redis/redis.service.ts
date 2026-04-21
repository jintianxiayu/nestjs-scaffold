/**
 * Redis 服务
 *
 * 功能说明：
 * - 提供 Redis 连接管理
 * - 封装常用的 Redis 操作
 * - 支持配置化连接参数
 *
 * 使用场景：
 * - 验证码存储（带过期时间）
 * - 频率限制
 * - Token 黑名单
 */
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

/** Redis 连接配置 */
const REDIS_CONFIG = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
  db: parseInt(process.env.REDIS_DB || '0', 10),
};

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  /** Redis 客户端实例 */
  private client!: Redis;

  /**
   * 初始化 Redis 连接
   */
  onModuleInit(): void {
    this.client = new Redis({
      ...REDIS_CONFIG,
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => Math.min(times * 50, 2000),
      connectTimeout: 10000,
    });

    this.client.on('error', (err) => {
      console.error('Redis 连接错误:', err);
    });

    this.client.on('connect', () => {
      console.log('Redis 连接成功');
    });
  }

  /**
   * 关闭 Redis 连接
   */
  async onModuleDestroy(): Promise<void> {
    await this.client?.quit();
  }

  /**
   * 设置值（带过期时间）
   *
   * @param key - 键
   * @param value - 值
   * @param ttlSeconds - 过期时间（秒）
   */
  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, 'EX', ttlSeconds);
  }

  /**
   * 获取值
   *
   * @param key - 键
   * @returns 值，不存在返回 null
   */
  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  /**
   * 删除键
   *
   * @param key - 键
   */
  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  /**
   * 检查键是否存在
   *
   * @param key - 键
   * @returns 是否存在
   */
  async exists(key: string): Promise<boolean> {
    const result = await this.client.exists(key);
    return result === 1;
  }

  /**
   * 自增操作
   *
   * @param key - 键
   * @returns 自增后的值
   */
  async incr(key: string): Promise<number> {
    return this.client.incr(key);
  }

  /**
   * 设置过期时间
   *
   * @param key - 键
   * @param ttlSeconds - 过期时间（秒）
   */
  async expire(key: string, ttlSeconds: number): Promise<void> {
    await this.client.expire(key, ttlSeconds);
  }

  /**
   * 获取剩余生存时间
   *
   * @param key - 键
   * @returns 剩余秒数，-1 表示永久，-2 表示不存在
   */
  async ttl(key: string): Promise<number> {
    return this.client.ttl(key);
  }
}
