/**
 * 配置加载模块
 *
 * 功能说明：
 * - 负责从 config.yaml 文件加载应用配置
 * - 支持通过 js-yaml 解析 YAML 格式配置文件
 * - 提供类型安全的配置访问接口
 *
 * 使用场景：
 * - 被 ConfigModule 作为配置源使用
 * - 日志模块需要从配置文件读取日志级别配置
 */
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

export interface LoggingConfig {
  level: string;
}

export interface LoggerConfig {
  default: LoggingConfig;
  loggers?: Record<string, LoggingConfig>;
}

export interface AppConfig {
  logging: LoggerConfig;
}

/**
 * 加载并解析 config.yaml 配置文件
 * @returns 解析后的配置对象
 */
export function loadConfiguration(): AppConfig {
  const configPath = path.resolve(process.cwd(), 'config.yaml');

  if (!fs.existsSync(configPath)) {
    // 如果配置文件不存在，返回默认配置
    return {
      logging: {
        default: { level: 'info' },
        loggers: {},
      },
    };
  }

  const fileContent = fs.readFileSync(configPath, 'utf8');
  const config = yaml.load(fileContent) as AppConfig;

  return config;
}
