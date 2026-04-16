## 1. 项目初始化

- [x] 1.1 创建 NestJS 项目基础结构（package.json, tsconfig.json, nest-cli.json）
- [x] 1.2 安装基础依赖（@nestjs/core, @nestjs/common, @nestjs/platform-express 等）
- [x] 1.3 安装 MongoDB 相关依赖（@nestjs/mongoose, mongoose）
- [x] 1.4 安装日志依赖（winston）
- [x] 1.5 安装验证相关依赖（class-validator, class-transformer, js-yaml）
- [x] 1.6 创建 .env 文件模板，包含 MONGODB_URI, MONGODB_DB_NAME, PORT, NODE_ENV

## 2. 配置模块

- [x] 2.1 创建 config 目录和 configuration.ts
- [x] 2.2 创建 config.module.ts
- [x] 2.3 创建 config.yaml 配置文件，包含 logging.default 和 logging.loggers 配置
- [x] 2.4 实现从 config.yaml 加载配置的功能

## 3. 日志模块

- [x] 3.1 创建 common/logger/logger.types.ts，定义 LoggerConfig 接口
- [x] 3.2 创建 common/logger/logger.service.ts，实现 Winston 实例管理
- [x] 3.3 创建 common/logger/logger.factory.ts，实现 LoggerFactory.getLogger()
- [x] 3.4 创建 common/logger/logger.module.ts
- [x] 3.5 验证 LoggerFactory.getLogger() 和 LoggerFactory.getLogger('name') 功能

## 4. traceId 传播模块

- [x] 4.1 创建 common/tracing/tracing.storage.ts，定义 AsyncLocalStorage
- [x] 4.2 创建 common/tracing/tracing.middleware.ts，实现 traceId 提取/生成逻辑
- [x] 4.3 在 AppModule 中注册 TracingMiddleware
- [x] 4.4 验证 traceId 从 header 提取和自动生成功能
- [x] 4.5 验证 traceId 在整个请求链路中的传播

## 5. 响应封装模块

- [x] 5.1 创建 common/response/response.types.ts，定义响应类型
- [x] 5.2 创建 common/response/response.interceptor.ts，实现响应封装逻辑（含 Content-Type 检测）
- [x] 5.3 在 AppModule 中全局注册 ResponseInterceptor
- [x] 5.4 验证 JSON 类型响应的封装格式（对象、数组、null）
- [x] 5.5 验证非 JSON 响应（文件流、HTML、重定向、SSE）不被打包

## 6. 异常处理模块

- [x] 6.1 创建 common/exception/error-codes.ts，定义错误码常量
- [x] 6.2 创建 BusinessException 自定义异常类
- [x] 6.3 创建 common/exception/all-exceptions.filter.ts，实现全局异常过滤
- [x] 6.4 在 AppModule 中全局注册 AllExceptionsFilter
- [x] 6.5 验证不同异常类型的错误码映射

## 7. DTO 验证模块

- [x] 7.1 创建 common/validation/validation.pipe.ts，配置 ValidationPipe
- [x] 7.2 在 AppModule 中全局注册 ValidationPipe
- [x] 7.3 验证 whitelist 和 forbidNonWhitelisted 功能
- [x] 7.4 验证类型转换功能

## 8. 数据库模块

- [x] 8.1 创建 database/database.module.ts，配置 Mongoose 连接
- [x] 8.2 在 AppModule 中导入 DatabaseModule
- [x] 8.3 验证 MongoDB 连接成功（需要 MongoDB 服务运行）

## 9. 集成测试

- [x] 9.1 创建测试 Controller 验证整体流程
- [x] 9.2 验证日志输出包含 traceId
- [x] 9.3 验证响应封装格式正确
- [x] 9.4 验证异常捕获和错误码返回正确
- [x] 9.5 验证 DTO 验证生效

## 10. 请求日志模块

- [x] 10.1 创建 common/request-log/request-log.decorator.ts，定义 @NoRequestLog 装饰器
- [x] 10.2 扩展 ResponseInterceptor，增加请求日志记录功能（入参+耗时）
- [x] 10.3 验证正常请求的日志记录（method, path, duration, body, query, params）
- [x] 10.4 验证 @NoRequestLog 装饰器跳过记录
- [x] 10.5 验证异常请求的错误日志记录
