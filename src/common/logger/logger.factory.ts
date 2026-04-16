/**
 * LoggerFactory - slf4j 风格的日志工厂类
 *
 * 功能说明：
 * - 提供 getLogger() 获取默认 logger
 * - 提供 getLogger(name) 获取命名 logger
 * - 命名 logger 可独立配置日志级别
 *
 * 使用场景：
 * - 替代 NestJS 原生 Logger
 * - 支持按模块或功能设置不同的日志级别
 * - 在整个应用中统一使用
 *
 * @example
 * // 获取默认 logger
 * const logger = LoggerFactory.getLogger();
 * logger.info('这是一条 info 日志');
 *
 * @example
 * // 获取命名 logger
 * const auditLogger = LoggerFactory.getLogger('audit');
 * auditLogger.debug('这是一条 debug 日志');
 */
import { LoggerService } from './logger.service';

/**
 * LoggerFactory 类
 * 提供静态方法获取 logger 实例
 */
export class LoggerFactory {
  /**
   * 私有的 LoggerService 实例引用
   * 通过 setLoggerService 设置
   */
  private static loggerService: LoggerService;

  /**
   * 设置 LoggerService 实例
   * 由 LoggerModule 在初始化时调用
   *
   * @param loggerService - LoggerService 实例
   */
  static setLoggerService(loggerService: LoggerService): void {
    LoggerFactory.loggerService = loggerService;
  }

  /**
   * 获取 logger 实例
   * 无参数时获取默认 logger，传入名称时获取命名 logger
   *
   * @param name - logger 名称（可选）
   *                 - undefined: 获取默认 logger，使用 default level 配置
   *                 - string: 获取命名 logger，使用 loggers[name] level 配置
   * @returns Logger 实例
   *
   * @example
   * // 获取默认 logger
   * const logger = LoggerFactory.getLogger();
   *
   * @example
   * // 获取 audit logger
   * const auditLogger = LoggerFactory.getLogger('audit');
   */
  static getLogger(name?: string): ReturnType<LoggerService['getLogger']> {
    if (!LoggerFactory.loggerService) {
      throw new Error('LoggerFactory not initialized. Please import LoggerModule.');
    }
    return LoggerFactory.loggerService.getLogger(name);
  }
}
