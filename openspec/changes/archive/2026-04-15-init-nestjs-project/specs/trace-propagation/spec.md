# Trace Propagation

## ADDED Requirements

### Requirement: traceId 提取

系统 SHALL 从 HTTP 请求 header 中提取 traceId，header 名称为 `x-trace-id`。

#### Scenario: 请求包含 traceId header
- **WHEN** HTTP 请求包含 `x-trace-id: abc123`
- **THEN** 系统 SHALL 使用 `abc123` 作为 traceId

#### Scenario: 请求不包含 traceId header
- **WHEN** HTTP 请求不包含 `x-trace-id` header
- **THEN** 系统 SHALL 生成一个新的 UUID 作为 traceId

### Requirement: traceId 传播

系统 SHALL 通过 AsyncLocalStorage 在整个请求链路中传播 traceId。

#### Scenario: traceId 在 Controller 中可用
- **WHEN** 请求进入系统且 traceId 已设置
- **THEN** Controller SHALL 能通过 Logger 输出的日志中包含正确的 traceId

#### Scenario: traceId 在 Service 中可用
- **WHEN** 请求进入系统且 traceId 已设置
- **THEN** Service SHALL 能通过 Logger 输出的日志中包含正确的 traceId

#### Scenario: traceId 在 Repository 中可用
- **WHEN** 请求进入系统且 traceId 已设置
- **THEN** Repository SHALL 能通过 Logger 输出的日志中包含正确的 traceId

### Requirement: traceId 生成

系统 SHALL 使用 UUID v4 作为 traceId 生成算法。

#### Scenario: 生成新的 traceId
- **WHEN** 需要生成新的 traceId
- **THEN** 系统 SHALL 生成符合 UUID v4 规范的字符串
