/**
 * 全局验证管道
 *
 * 功能说明：
 * - 配置 ValidationPipe 用于 DTO 自动验证和转换
 * - 启用 whitelist 和 forbidNonWhitelisted 安全选项
 * - 支持类型转换
 *
 * 使用场景：
 * - 在 AppModule 中全局注册
 * - 自动验证所有请求体的 DTO
 */
import { ValidationPipe } from '@nestjs/common';

/**
 * 创建并返回全局验证管道配置
 *
 * 配置说明：
 * - whitelist: true - 剥除非白名单属性，防止恶意请求
 * - forbidNonWhitelisted: true - 拒绝包含非白名单属性的请求
 * - transform: true - 自动类型转换
 */
export const createValidationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
