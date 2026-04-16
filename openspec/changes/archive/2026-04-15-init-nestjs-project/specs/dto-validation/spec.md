# DTO Validation

## ADDED Requirements

### Requirement: 全局 ValidationPipe

系统 SHALL 在全局启用 ValidationPipe，对所有 HTTP 请求进行 DTO 验证。

#### Scenario: 请求参数验证通过
- **WHEN** POST 请求 body 符合 DTO 定义的验证规则
- **THEN** 请求 SHALL 继续到 Controller，body 被转换为 DTO 实例

#### Scenario: 请求参数验证失败
- **WHEN** POST 请求 body 不符合 DTO 定义的验证规则
- **THEN** 系统 SHALL 返回 `{"code": 40000, "message": "<验证错误消息>", "data": null}`

### Requirement: ValidationPipe 配置

ValidationPipe SHALL 使用以下配置：

| 配置项 | 值 | 说明 |
|--------|-----|------|
| whitelist | true | 剥除非白名单属性 |
| forbidNonWhitelisted | true | 拒绝非白名单属性 |
| transform | true | 自动类型转换 |
| enableImplicitConversion | true | 隐式类型转换 |

#### Scenario: 白名单过滤
- **WHEN** DTO 定义了白名单属性 `name`, `email`，但请求 body 包含 `password`
- **THEN** 转换后的 DTO 实例 SHALL 不包含 `password` 属性

#### Scenario: 拒绝非白名单属性
- **WHEN** DTO 定义了白名单属性 `name`，但请求 body 包含 `extraField`
- **THEN** 系统 SHALL 返回验证错误响应

### Requirement: DTO 定义支持

系统 SHALL 支持通过 class-validator 装饰器定义 DTO 验证规则。

#### Scenario: 定义必填字段
- **WHEN** DTO 使用 `@IsNotEmpty()` 装饰 name 字段
- **THEN** 不提供 name 字段的请求 SHALL 被拒绝

#### Scenario: 定义类型验证
- **WHEN** DTO 使用 `@IsEmail()` 装饰 email 字段
- **THEN** 提供无效 email 格式的请求 SHALL 被拒绝
