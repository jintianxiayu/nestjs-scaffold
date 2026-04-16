# Response Wrapper

## ADDED Requirements

### Requirement: JSON 响应统一封装

系统 SHALL 通过 ResponseInterceptor 将所有返回 `application/json` 的 Controller 响应封装为统一格式：

```json
{
  "code": 0,
  "data": <实际返回值>
}
```

#### Scenario: 成功响应对象
- **WHEN** Controller 返回 `{name: 'test', value: 123}` 且 Content-Type 为 application/json
- **THEN** 实际 HTTP 响应 SHALL 是 `{"code": 0, "data": {"name": "test", "value": 123}}`

#### Scenario: 成功响应数组
- **WHEN** Controller 返回 `[1, 2, 3]` 且 Content-Type 为 application/json
- **THEN** 实际 HTTP 响应 SHALL 是 `{"code": 0, "data": [1, 2, 3]}`

#### Scenario: 成功响应 null
- **WHEN** Controller 返回 null 且 Content-Type 为 application/json
- **THEN** 实际 HTTP 响应 SHALL 是 `{"code": 0, "data": null}`

#### Scenario: 成功响应字符串
- **WHEN** Controller 返回 `"hello"` 且 Content-Type 为 application/json
- **THEN** 实际 HTTP 响应 SHALL 是 `{"code": 0, "data": "hello"}`

### Requirement: 非 JSON 响应不封装

系统 SHALL 跳过以下场景的响应封装：

#### Scenario: 文件流响应
- **WHEN** Controller 返回文件流（Content-Type 为 `application/octet-stream`）
- **THEN** 响应 SHALL 直接返回原始数据，不进行封装

#### Scenario: HTML 响应
- **WHEN** Controller 返回 HTML 页面（Content-Type 为 `text/html`）
- **THEN** 响应 SHALL 直接返回原始 HTML，不进行封装

#### Scenario: 重定向响应
- **WHEN** Controller 执行 `res.redirect(302, '/new-location')`
- **THEN** 响应 SHALL 执行重定向，不进行封装

#### Scenario: SSE 响应
- **WHEN** Controller 返回 Server-Sent Events 流
- **THEN** 响应 SHALL 保持流式传输，不进行封装

#### Scenario: 204 No Content
- **WHEN** Controller 返回空响应（状态码 204）
- **THEN** 响应 SHALL 直接返回空响应，不进行封装

### Requirement: 响应码定义

### Requirement: 响应码定义

成功响应的 code SHALL 固定为 0。

#### Scenario: 所有成功响应使用 code 0
- **WHEN** Controller 正常返回任何值
- **THEN** 响应的 code SHALL 是 0
