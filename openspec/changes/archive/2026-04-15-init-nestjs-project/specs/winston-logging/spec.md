# Winston Logging

## ADDED Requirements

### Requirement: LoggerFactory.getLogger

系统 SHALL 提供 `LoggerFactory.getLogger(name?)` 方法获取 logger 实例。无参数调用返回默认 logger，带 name 参数返回命名 logger。

#### Scenario: 获取默认 logger
- **WHEN** 调用 `LoggerFactory.getLogger()`
- **THEN** 返回使用 default 配置的 logger 实例，level 为 info

#### Scenario: 获取命名 logger
- **WHEN** 调用 `LoggerFactory.getLogger('audit')`
- **THEN** 返回使用 audit 配置的 logger 实例，level 从 config.yaml 读取

#### Scenario: 命名 logger 未配置
- **WHEN** 调用 `LoggerFactory.getLogger('unknown')` 且 'unknown' 在 config.yaml 中未配置
- **THEN** 返回使用 default 配置的 logger 实例

### Requirement: 日志配置管理

系统 SHALL 从 config.yaml 读取日志配置，配置结构如下：

```yaml
logging:
  default:
    level: info
  loggers:
    audit:
      level: debug
```

#### Scenario: 加载日志配置
- **WHEN** 应用启动
- **THEN** 系统 SHALL 从 config.yaml 加载日志配置，未配置的命名 logger 使用 default 配置

### Requirement: 日志输出

日志输出 SHALL 包含以下信息：
- 时间戳
- 日志级别
- traceId（如果可用）
- logger 名称
- 日志消息

#### Scenario: 输出带 traceId 的日志
- **WHEN** 在有 traceId 的请求上下文中调用 logger
- **THEN** 日志 SHALL 包含 traceId 字段

### Requirement: Winston 集成

系统 SHALL 使用 winston 作为日志库，支持以下日志级别：error、warn、info、debug、verbose。

#### Scenario: 不同级别的日志输出
- **WHEN** 调用 logger.error/warn/info/debug/verbose
- **THEN** 系统 SHALL 输出对应级别的日志
