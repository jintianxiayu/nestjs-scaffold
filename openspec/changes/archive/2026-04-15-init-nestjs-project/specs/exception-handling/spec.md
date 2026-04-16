# Exception Handling

## ADDED Requirements

### Requirement: 全局异常捕获

系统 SHALL 通过 AllExceptionsFilter 捕获所有未处理的异常，并返回统一错误响应格式。

#### Scenario: HTTP 异常转换
- **WHEN** Controller 抛出 `NotFoundException`
- **THEN** 错误响应 SHALL 是 `{"code": 40400, "message": "资源不存在", "data": null}`

#### Scenario: 自定义业务异常
- **WHEN** Controller 抛出 `BusinessException(40401)`
- **THEN** 错误响应 SHALL 是 `{"code": 40401, "message": "<异常消息>", "data": null}`

#### Scenario: 未处理异常
- **WHEN** 发生任何未捕获的异常
- **THEN** 错误响应 SHALL 是 `{"code": 50000, "message": "服务器内部错误", "data": null}`

### Requirement: 统一错误响应格式

所有异常响应 SHALL 使用以下格式：

```json
{
  "code": <XYYZZZ错误码>,
  "message": "<错误消息>",
  "data": null
}
```

#### Scenario: 错误响应格式一致性
- **WHEN** 任何异常被捕获
- **THEN** 响应格式 SHALL 始终包含 code、message、data 三个字段

### Requirement: 错误码映射

系统 SHALL 根据 HTTP 状态码和异常类型映射到正确的错误码：

| HTTP 状态码 | 异常类型 | 错误码 |
|-------------|----------|--------|
| 400 | BadRequestException | 40000 |
| 401 | UnauthorizedException | 40100 |
| 403 | ForbiddenException | 40300 |
| 404 | NotFoundException | 40400 |
| 500 | 其他未处理异常 | 50000 |

### Requirement: BusinessException

系统 SHALL 提供 BusinessException 类，允许指定精确的错误码。

#### Scenario: 自定义错误码
- **WHEN** 抛出 `new BusinessException(40401, '用户不存在')`
- **THEN** 响应 code SHALL 是 40401，message SHALL 是 '用户不存在'
