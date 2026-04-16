/**
 * 日志配置类型定义
 *
 * 功能说明：
 * - 定义 LoggerConfig 接口，用于配置日志级别等参数
 * - 提供日志记录的标准化配置结构
 *
 * 使用场景：
 * - 用于从 config.yaml 读取日志配置
 * - LoggerFactory 和 LoggerService 使用此类型
 */
export interface LoggerConfig {
  /**
   * 日志级别
   * @example 'debug' | 'info' | 'warn' | 'error'
   */
  level: string;
}

/**
 * 日志配置映射结构
 * - default: 默认日志配置
 * - loggers: 命名日志配置，key 为 logger 名称
 */
export interface LoggerConfiguration {
  default: LoggerConfig;
  loggers?: Record<string, LoggerConfig>;
}
