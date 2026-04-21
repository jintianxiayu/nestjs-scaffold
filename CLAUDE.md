# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

NestJS 项目脚手架，使用 [OpenSpec](https://github.com/openspec/openspec) 方法论管理变更。规范定义在 `openspec/`，所有实现必须遵循规范。

## 开发命令

```bash
npm install        # 安装依赖
npm run build     # 构建项目
npm run start:dev # 开发环境启动（热重载）
npm run start      # 生产环境启动
npm run lint       # ESLint 检查
npm run format     # Prettier 格式化
npm test           # 运行测试
npm run test:watch # 监听模式运行测试
```

## OpenSpec 工作流

使用 opsx 命令管理变更：

- `/opsx:propose` — 创建新变更提案
- `/opsx:explore` — 探索想法和问题
- `/opsx:apply` — 应用变更实现
- `/opsx:archive` — 归档已完成变更

变更目录结构：`openspec/changes/<name>/` 下包含 `proposal.md`、`design.md`、`tasks.md` 和 `specs/`。

## 规则约束

### 代码约束：
- 生成或修改代码时，必须先读取 `.claude/rules/typescript.md` 中的规则
- 类、方法必须包含详细文档注释（背景和使用场景）
- 关键变量和逻辑必须注释说明
- 禁止通过console输出，只可通过logger记录日志

### 流程约束
- 提交代码前需通过 npm run format 格式化代码

## 架构说明

### 核心模块

- `src/auth/` — 认证模块（JWT + Refresh Token，密码/验证码登录）
- `src/account/` — 账号模块（username/phone/email 凭证管理）
- `src/store/` — 店铺模块
- `src/store-member/` — 店铺成员模块（owner/admin/staff 角色）
- `src/verification-code/` — 验证码模块（Redis 存储，5 分钟过期）

### 共享模块

- `src/common/redis/` — Redis 服务封装
- `src/common/exception/` — 错误码（ErrorCodes）和业务异常（BusinessException）
- `src/common/response/` — 统一响应格式
- `src/common/validation/` — 全局参数校验管道

### 技术栈

- NestJS 10 + Mongoose 8 + Redis (ioredis)
- JWT 认证（@nestjs/jwt + passport-jwt）
- 参数校验（class-validator + class-transformer）
- 路径别名：`@/*` 指向 `src/*`

## TypeScript & NestJS 注意事项

- Mongoose Schema 类属性使用装饰器时需要 `!` 断言非空（如 `name!: string`）
- Service 方法返回 Mongoose 查询结果时使用 `Document` 类型（`AccountDocument`）而非普通类
- 扩展 Express Request 用自定义接口而非直接继承
- Redis 模块放在 `src/common/redis/`，全局共享

## 错误码规范

错误码格式：`XYYZZZ`（X=HTTP系列，YY=模块编号，ZZZ=错误序号）

- 1000-1999：验证码
- 2000-2999：认证
- 3000-3999：账号
- 4000-4999：店铺

使用 `BusinessException` 抛出业务异常，不要使用原生 `Error`。
