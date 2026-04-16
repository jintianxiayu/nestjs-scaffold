## Why

需要一个 NestJS 项目脚手架，统一团队开发规范。包含 MongoDB 数据库集成、Winston 日志系统（slf4j 风格）、全局响应封装、全局异常捕获、DTO 自动转换以及 traceId 全链路追踪能力。

## What Changes

- 初始化 NestJS 项目基础结构
- 集成 MongoDB 数据库（@nestjs/mongoose，Schema 方式）
- 实现 Winston 日志系统，支持 `LoggerFactory.getLogger(name?)` 获取默认或命名 logger
- 实现 traceId 全链路传播（基于 AsyncLocalStorage）
- 全局响应拦截器，统一封装为 `{"code": 0, "data": ...}` 格式
- 全局异常过滤器，支持 XYYZZZ 错误码规范
- 全局 ValidationPipe，支持 DTO 自动转换和验证
- 定义错误码编码规范（XYYZZZ）
- 请求日志记录，自动记录 HTTP 方法、路径、入参（body/query/params）、耗时

## Capabilities

### New Capabilities

- `mongodb-integration`: MongoDB 数据库集成，使用 @nestjs/mongoose 和 Schema 模式
- `winston-logging`: Winston 日志系统，LoggerFactory.getLogger 风格，支持命名 logger 配置
- `trace-propagation`: traceId 全链路传播，从 HTTP header 获取或服务端生成 uuid，通过 AsyncLocalStorage 在整个请求链中传递
- `response-wrapper`: 全局响应封装，Controller 返回值统一包装为 `{code, data}` 格式
- `exception-handling`: 全局异常捕获，统一错误响应格式
- `dto-validation`: DTO 自动转换和验证，使用 class-validator + class-transformer
- `error-codes`: 错误码规范 XYYZZZ（X=HTTP系列，YY=模块编号，ZZZ=错误序号）
- `request-logging`: 请求日志记录，通过 ResponseInterceptor 实现，自动记录 HTTP 方法、路径、入参、耗时，支持 @NoRequestLog 装饰器跳过记录

### Modified Capabilities

（无）

## Impact

- 新增依赖：`@nestjs/mongoose`、`mongoose`、`winston`、`class-validator`、`class-transformer`、`js-yaml`
- 影响范围：所有 Controller、Service、Module
- 配置文件：新增 `config.yaml` 用于日志配置
- 环境变量：`.env` 文件用于数据库连接等配置

## Rollback Plan

如需回滚，删除新增的依赖和配置文件，恢复初始状态即可。项目尚未投入实际使用，无数据迁移需求。

## Affected Teams

- 后端开发团队
