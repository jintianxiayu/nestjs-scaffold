/**
 * Winston 日志实例管理服务
 *
 * 功能说明：
 * - 管理 Winston logger 实例的生命周期
 * - 根据配置创建并维护不同名称的 logger
 * - 提供日志输出格式化，包含 traceId 支持
 *
 * 使用场景：
 * - 被 LoggerFactory 调用以获取 Winston 实例
 * - 内部缓存 logger 实例，避免重复创建
 */
import { Injectable, Inject } from '@nestjs/common';
import * as winston from 'winston';
import * as path from 'path';
import { AppConfig } from '../../config/configuration';
import { LoggerFactory } from './logger.factory';

/**
 * 获取当前请求的 traceId
 * 用于在日志中添加 traceId 字段实现链路追踪
 */
function getTraceId(): string | undefined {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { tracingStorage } = require('../tracing/tracing.storage');
  const store = tracingStorage.getStore();
  return store?.traceId;
}

/**
 * 从调用栈获取调用位置信息
 * 格式: filename:lineNumber
 */
function getCallerInfo(): string {
  // 保存原始值
  const originalPrepareStackTrace = Error.prepareStackTrace;

  try {
    Error.prepareStackTrace = (_, stack) => stack;
    const err = new Error();
    // 跳过 getCallerInfo、logMethod、createLogWrapper 等内部调用
    Error.captureStackTrace(err, getCallerInfo);
    const stack = err.stack as unknown as NodeJS.CallSite[];

    // 需要跳过的函数名或文件名模式
    const skipPatterns = [
      'logger.service.ts',
      'logger.service.js',
      'logger.factory.ts',
      'logger.factory.js',
      'async_hooks',
      'createLogWrapper',
      'logMethod',
      'Object.<anonymous>',
    ];

    // 查找第一个不在跳过列表中的调用
    for (let i = 0; i < stack.length; i++) {
      const frame = stack[i];
      const filename = frame.getFileName() || '';
      const funcName = frame.getFunctionName() || '';

      // 检查是否应该跳过
      const shouldSkip = skipPatterns.some(pattern =>
        filename.includes(pattern) || funcName.includes(pattern)
      );

      if (shouldSkip) {
        continue;
      }

      const lineNumber = frame.getLineNumber();
      const basename = path.basename(filename);
      return `${basename}:${lineNumber}`;
    }
    return 'unknown:0';
  } catch {
    return 'unknown:0';
  } finally {
    // 恢复原始值
    Error.prepareStackTrace = originalPrepareStackTrace;
  }
}

/**
 * 自定义日志格式
 * 格式: YYYY-MM-DD HH:mm:ss.SSS LEVEL [traceId] [loggerName] [file:line] message
 */
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const traceId = getTraceId();
    const loggerName = (meta as { loggerName?: string }).loggerName || 'default';
    const caller = (meta as { caller?: string }).caller || 'unknown:0';

    // 过滤掉 loggerName、caller、traceId，只保留业务数据
    const filteredMeta = Object.keys(meta)
      .filter(k => !['loggerName', 'caller', 'traceId'].includes(k))
      .reduce((obj, k) => ({ ...obj, [k]: meta[k as keyof typeof meta] }), {} as Record<string, unknown>);

    const metaStr = Object.keys(filteredMeta).length ? JSON.stringify(filteredMeta) : '';

    const traceIdStr = traceId ? ` [${traceId}]` : '';
    const loggerNameStr = ` [${loggerName}]`;
    const callerStr = ` [${caller}]`;

    return `${timestamp} ${level.toUpperCase()}${traceIdStr}${loggerNameStr}${callerStr}: ${message} ${metaStr}`.trim();
  }),
);

/**
 * 创建带 caller 信息的日志方法包装
 */
function createLogWrapper(logger: winston.Logger, loggerName: string): winston.Logger {
  // 创建代理对象
  const wrapper = Object.create(Object.getPrototypeOf(logger));

  // 复制所有可枚举的属性
  Object.defineProperties(wrapper, Object.getOwnPropertyDescriptors(logger));

  // 包装 log 方法和其他日志方法
  const logMethod = (level: string, message: string, ...args: unknown[]) => {
    const caller = getCallerInfo();
    // 调用原始 logger 的方法，传入额外 metadata
    if (args.length > 0 && typeof args[0] === 'object') {
      (args[0] as Record<string, unknown>).caller = caller;
    } else {
      args.unshift({ caller, loggerName });
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (logger as any)[level].apply(logger, [message, ...args]);
    return wrapper;
  };

  wrapper.log = (message: string, ...args: unknown[]) => logMethod('log', message, ...args);
  wrapper.error = (message: string, ...args: unknown[]) => logMethod('error', message, ...args);
  wrapper.warn = (message: string, ...args: unknown[]) => logMethod('warn', message, ...args);
  wrapper.info = (message: string, ...args: unknown[]) => logMethod('info', message, ...args);
  wrapper.verbose = (message: string, ...args: unknown[]) => logMethod('verbose', message, ...args);
  wrapper.debug = (message: string, ...args: unknown[]) => logMethod('debug', message, ...args);
  wrapper.silly = (message: string, ...args: unknown[]) => logMethod('silly', message, ...args);

  return wrapper;
}

@Injectable()
export class LoggerService {
  /**
   * Logger 实例缓存
   * key: logger 名称，value: Winston logger 实例
   */
  private readonly loggers: Map<string, winston.Logger> = new Map();

  constructor(@Inject('APP_CONFIG') private readonly appConfig: AppConfig) {
    // 在构造时将自己注册到 LoggerFactory
    LoggerFactory.setLoggerService(this);
  }

  /**
   * 获取指定名称的 Winston logger 实例
   * 如果不存在则创建新的实例
   *
   * @param name - logger 名称，如果为 undefined 则使用默认配置
   * @returns Winston logger 实例
   */
  getLogger(name?: string): winston.Logger {
    const cacheKey = name || 'default';

    if (this.loggers.has(cacheKey)) {
      return this.loggers.get(cacheKey)!;
    }

    const logger = this.createLogger(name);
    const wrappedLogger = createLogWrapper(logger, cacheKey);
    this.loggers.set(cacheKey, wrappedLogger);
    return wrappedLogger;
  }

  /**
   * 创建 Winston logger 实例
   *
   * @param name - logger 名称，undefined 使用默认配置
   * @returns Winston logger 实例
   */
  private createLogger(name?: string): winston.Logger {
    let level = 'info';
    const loggerName = name || 'default';

    // 从配置中获取日志级别
    if (name && this.appConfig.logging?.loggers?.[name]) {
      level = this.appConfig.logging.loggers[name].level;
    } else if (this.appConfig.logging?.default) {
      level = this.appConfig.logging.default.level;
    }

    return winston.createLogger({
      level,
      format: logFormat,
      defaultMeta: { loggerName },
      transports: [
        new winston.transports.Console(),
      ],
    });
  }
}
