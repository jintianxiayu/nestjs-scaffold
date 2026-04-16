## Context

基于 NestJS 框架构建项目脚手架，提供企业级应用开发的基础设施。包括 MongoDB 数据库、Winston 日志系统、统一响应封装和异常处理、DOC 验证转换等能力。

当前技术选型：
- Node.js >= 16（支持 AsyncLocalStorage）
- NestJS 最新稳定版
- MongoDB + Mongoose（@nestjs/mongoose）
- Winston 日志

## Goals / Non-Goals

**Goals:**
- 提供完整的 NestJS 项目基础结构
- 实现 slf4j 风格的日志系统（LoggerFactory.getLogger）
- 支持 traceId 全链路追踪
- 统一 API 响应格式和异常处理
- 支持 DTO 自动验证转换

**Non-Goals:**
- 不包含具体业务模块实现
- 不包含用户认证/授权（后续扩展）
- 不包含多环境配置（仅 .env）
- 不包含国际化

## Decisions

### Decision 1: 日志系统架构

**选择**: Winston + 自定义 LoggerFactory

**理由**: 满足 slf4j 风格需求，支持命名 logger，通过配置文件管理日志级别。

**替代方案考虑**:
- NestJS 原生 Logger：功能简单，不满足复杂需求
- winston-daily-rotate-file：本次仅输出到控制台，暂不需要文件轮转

**配置结构**:
```yaml
logging:
  default:
    level: info
  loggers:
    audit:
      level: debug
```

### Decision 2: traceId 传播方案

**选择**: AsyncLocalStorage

**理由**:
- Node.js 16+ 原生支持，无需引入额外依赖
- 可以在不修改函数签名的情况下在整个调用链中传递
- 性能开销小

**实现方式**:
- Middleware 拦截请求，提取 header 或生成 uuid
- 通过 AsyncLocalStorage 存储
- Logger 自动从 AsyncLocalStorage 读取并输出

### Decision 3: 响应封装策略

**选择**: ResponseInterceptor + Content-Type 智能检测

**理由**:
- 只对 `application/json` 类型响应进行封装
- 重定向、文件流、SSE 等特殊响应保持原样
- 拦截器中通过 `response.getHeader('content-type')` 检测 Content-Type，无需装饰器

**封装格式**:
```json
{
  "code": 0,
  "data": <实际数据>
}
```

**不进行封装的场景**:

| 场景 | 检测方式 | 原因 |
|------|----------|------|
| `@Res()` 装饰器直接操作响应 | 检查方法参数 | 开发者自行控制响应 |
| `Content-Type` 非 `application/json` | `response.getHeader('content-type')` | 非 JSON 响应 |
| 流式响应/SSE | Content-Type 不是 application/json | 数据分块传输 |
| 重定向响应 | 状态码 3xx | Location header 已设置 |
| 204 No Content | 状态码 | 无响应体 |

**实现要点**:

```typescript
@Injectable()
class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse();
    const handler = context.getHandler();

    // 1. 使用 @Res() 直接操作响应 → 跳过
    const usesRes = handler.parameters?.some(
      p => p.metatype === Res || p.data === 'response'
    );
    if (usesRes) return next.handle();

    return next.handle().pipe(
      map(data => {
        // 2. 非 JSON Content-Type → 跳过
        const contentType = response.getHeader('content-type');
        if (contentType && !String(contentType).includes('application/json')) {
          return data;
        }
        // 3. 204 No Content → 跳过
        if (response.statusCode === 204) {
          return data;
        }
        return { code: 0, data };
      })
    );
  }
}
```

### Decision 4: 错误码规范

**格式**: XYYZZZ

| 位置 | 含义 | 取值 |
|------|------|------|
| X | HTTP 系列 | 4=客户端错误，5=服务端错误 |
| YY | 模块编号 | 00-99，2位数字 |
| ZZZ | 具体错误序号 | 000-999，3位数字 |

**示例**: 40401 = 4(客户端错误) 04(用户模块) 01(资源不存在)

### Decision 5: DTO 验证方式

**选择**: 全局 ValidationPipe

**配置**:
- `whitelist: true` - 剥除非白名单属性
- `forbidNonWhitelisted: true` - 拒绝非白名单属性
- `transform: true` - 自动类型转换
- `enableImplicitConversion: true` - 隐式类型转换

### Decision 6: 请求日志记录

**选择**: 扩展 ResponseInterceptor + @NoRequestLog 装饰器

**理由**:
- 复用现有 ResponseInterceptor，在其中增加请求日志功能
- 通过装饰器控制，避免对敏感操作（如登录）的日志记录
- 入参和耗时合并到一条日志，便于关联分析

**日志格式**:
```
{时间} {级别} [traceId] [http] [file:line] {method} {path} {duration}ms {"body":{},"query":{},"params":{}}
```

**示例**:
```
2026-04-15 18:00:00.123 INFO [trace-123] [http] [test.controller.js:45] POST /api/users 234ms {"body":{"name":"test"},"query":{}}
```

**实现要点**:

```typescript
// 装饰器定义
export const NO_REQUEST_LOG_KEY = 'no_request_log';
export const NoRequestLog = () => SetMetadata(NO_REQUEST_LOG_KEY, true);

// ResponseInterceptor 扩展
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // 1. 检查 @NoRequestLog
    const handler = context.getHandler();
    const noLog = Reflect.getMetadata(NO_REQUEST_LOG_KEY, handler);
    if (noLog) return next.handle();

    // 2. 获取请求信息
    const request = context.switchToHttp().getRequest();
    const { method, path, body, query, params } = request;
    const traceId = getTraceId();
    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        const logger = LoggerFactory.getLogger('http');
        logger.info(
          `[${method}] ${path} - ${duration}ms`,
          { traceId, body, query, params }
        );
      }),
      catchError(err => {
        const duration = Date.now() - startTime;
        const logger = LoggerFactory.getLogger('http');
        logger.error(
          `[${method}] ${path} - ${duration}ms - ${err.message}`,
          { traceId, body, query, params }
        );
        throw err;
      })
    );
  }
}
```

**跳过记录的场景**:
- 方法有 `@NoRequestLog()` 装饰器
- Content-Type 非 JSON（已在响应封装逻辑中处理）

**使用方式**:
```typescript
@Controller('users')
export class UsersController {
  @NoRequestLog()  // 不记录请求日志
  @Post('login')
  login(@Body() dto: LoginDto) { ... }

  @Post()
  create(@Body() dto: CreateUserDto) { ... }  // 正常记录
}
```

## 模块设计

### 模块列表

| 模块名 | 功能 | 依赖模块 | 关键文件 |
|--------|------|----------|----------|
| app | 应用入口，根模块 | 所有业务模块 | app.module.ts |
| config | 配置管理 | - | config.module.ts, configuration.ts |
| database | MongoDB 连接 | config | database.module.ts |
| logger | Winston 日志系统 | config | logger.module.ts, logger.factory.ts, logger.service.ts |
| tracing | traceId 传播 | logger | tracing.middleware.ts |
| response | 响应封装、请求日志 | logger | response.interceptor.ts |
| exception | 异常处理 | logger, response | all-exceptions.filter.ts |
| validation | DTO 验证 | - | validation.pipe.ts |

### 目录结构

```
src/
├── common/
│   ├── logger/
│   │   ├── logger.factory.ts    # LoggerFactory.getLogger()
│   │   ├── logger.service.ts     # Winston 实例管理
│   │   ├── logger.module.ts
│   │   └── logger.types.ts
│   ├── tracing/
│   │   ├── tracing.middleware.ts # traceId 提取/生成
│   │   └── tracing.storage.ts    # AsyncLocalStorage
│   ├── response/
│   │   ├── response.interceptor.ts
│   │   └── response.types.ts
│   ├── exception/
│   │   ├── all-exceptions.filter.ts
│   │   └── error-codes.ts        # 错误码定义
│   └── validation/
│       └── validation.pipe.ts
├── config/
│   ├── configuration.ts         # 配置加载
│   └── config.module.ts
├── database/
│   └── database.module.ts
└── app.module.ts
config.yaml                       # 日志配置
.env                              # 环境变量
```

### 关键类设计

#### LoggerFactory

```typescript
class LoggerFactory {
  static getLogger(name?: string): Logger
  // 无 name → default logger
  // 有 name → 命名 logger，level 单独配置
}
```

#### ResponseInterceptor

```typescript
// SkipWrapResponse 装饰器元数据 key
export const SKIP_WRAP_RESPONSE_KEY = 'skip_wrap_response';

// 跳过封装装饰器
export const SkipWrapResponse = () => SetMetadata(SKIP_WRAP_RESPONSE_KEY, true);

@Injectable()
class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse();
    const handler = context.getHandler();

    // 1. 使用 @Res() 直接操作响应 → 跳过
    const usesRes = handler.parameters?.some(
      p => p.metatype === Res || p.data === 'response'
    );
    if (usesRes) return next.handle();

    // 2. 使用 @SkipWrapResponse() → 跳过
    const skipWrap = Reflect.getMetadata(SKIP_WRAP_RESPONSE_KEY, handler);
    if (skipWrap) return next.handle();

    return next.handle().pipe(
      map(data => {
        // 3. 非 JSON Content-Type → 跳过
        const contentType = response.getHeader('content-type');
        if (contentType && !String(contentType).includes('application/json')) {
          return data;
        }
        // 4. 204 No Content → 跳过
        if (response.statusCode === 204) {
          return data;
        }
        return { code: 0, data };
      })
    );
  }
}
```

#### AllExceptionsFilter

```typescript
class AllExceptionsFilter implements ExceptionFilter {
  catch(exception, host) {
    const response = ...
    response.status(200).json({
      code: <XYYZZZ错误码>,
      message: <错误消息>,
      data: null
    })
  }
}
```

#### TracingMiddleware

```typescript
@Injectable()
class TracingMiddleware implements NestMiddleware {
  use(req, res, next) {
    const traceId = req.headers['x-trace-id'] || generateUUID()
    AsyncLocalStorage.run({ traceId }, () => next())
  }
}
```

## 错误码定义（初始）

| 错误码 | 模块 | 说明 |
|--------|------|------|
| 40000 | 通用 | 参数校验失败 |
| 40100 | 通用 | 认证失败 |
| 40300 | 通用 | 禁止访问 |
| 40400 | 通用 | 资源不存在 |
| 50000 | 通用 | 服务器内部错误 |

模块编号分配（预留）：
- 00：通用
- 01：用户模块
- 02：认证模块
- 03：订单模块
- 04：商品模块
- ... 可扩展

## 环境变量设计

| 变量名 | 说明 | 必填 | 默认值 |
|--------|------|------|--------|
| MONGODB_URI | MongoDB 连接地址 | 是 | - |
| MONGODB_DB_NAME | 数据库名称 | 是 | - |
| PORT | 服务端口 | 否 | 3000 |
| NODE_ENV | 环境 | 否 | development |

## 配置设计

### config.yaml（用于日志配置）

```yaml
logging:
  default:
    level: info
  loggers:
    audit:
      level: debug
```

## Risks / Trade-offs

| Risk | Mitigation |
|------|------------|
| AsyncLocalStorage 在某些边缘情况可能丢失（如跨进程调用） | 当前仅在同进程内使用，足够 |
| 错误码冲突 | 建立错误码文档，新模块需申请编号 |
| ValidationPipe 过于严格影响调试 | 开发环境可关闭 forbidNonWhitelisted |

## Open Questions

（无）

## 测试设计

### 按模块划分的测试用例

#### Logger 模块

| 用例 | 输入 | 预期输出 |
|------|------|----------|
| 获取默认 logger | getLogger() | 返回 level=info 的 logger |
| 获取命名 logger | getLogger('audit') | 返回 level=debug 的 audit logger |
| 命名 logger 未配置 | getLogger('unknown') | 回退到 default logger |
| 输出带 traceId | 正常日志调用 | 日志包含 traceId 字段 |

#### Response 模块

| 用例 | 输入 | 预期输出 |
|------|------|----------|
| 正常响应 | Controller 返回 {name: 'test'} | {code: 0, data: {name: 'test'}} |
| null 响应 | Controller 返回 null | {code: 0, data: null} |
| 数组响应 | Controller 返回 [1,2,3] | {code: 0, data: [1,2,3]} |
| 文件流响应 | Content-Type: application/octet-stream | 原始数据，不封装 |
| HTML 响应 | Content-Type: text/html | 原始 HTML，不封装 |
| @Res() 直接操作 | 使用 @Res() 装饰器 | 原始响应，不封装 |

#### Exception 模块

| 用例 | 输入 | 预期输出 |
|------|------|----------|
| HttpException | throw new NotFoundException() | code: 40400 |
| 自定义业务异常 | throw new BusinessException(40401) | code: 40401 |
| 未处理异常 | 任意未捕获异常 | code: 50000 |

#### Tracing 模块

| 用例 | 输入 | 预期输出 |
|------|------|----------|
| 有 header | x-trace-id: abc123 | traceId = abc123 |
| 无 header | 无 x-trace-id | traceId = 新生成 uuid |
| 子服务获取 | 任意 service 调用 | 可获取正确 traceId |

#### Request Logging 模块

| 用例 | 输入 | 预期输出 |
|------|------|----------|
| 正常请求 | POST /api/users {body} | 日志包含 method, path, duration, body, query |
| 异常请求 | POST /api/users 抛出异常 | 日志为 error 级别，包含错误信息 |
| 跳过记录 | 方法有 @NoRequestLog | 不记录该请求日志 |
| 耗时记录 | 任意请求 | 日志包含耗时（ms） |
