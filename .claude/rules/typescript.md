# TypeScript 开发规范

## 1. 前言

### 1.1 目的
本规范旨在统一团队 TypeScript 代码风格，提高代码的可读性、可维护性和可靠性，减少潜在错误。

### 1.2 适用范围
本规范适用于所有使用 TypeScript 开发的项目（前端、Node.js 等）。

### 1.3 基本原则
- **清晰优先**：代码首先是给人读的，其次才是给机器执行的。
- **类型安全**：充分利用 TypeScript 的类型系统，避免使用 `any`。
- **一致性**：遵循统一的命名、格式和结构约定。
- **可维护性**：代码应易于理解、修改和扩展。

---

## 2. 代码格式化

使用 **Prettier** 自动格式化代码，确保风格统一。

### 2.1 推荐配置
```json
{
  "semi": true,                     // 语句末尾加分号
  "singleQuote": true,              // 使用单引号
  "tabWidth": 2,                    // 缩进2个空格
  "trailingComma": "all",           // 多行时尾随逗号
  "printWidth": 100,                // 每行最大宽度
  "arrowParens": "always",          // 箭头函数参数始终加括号
  "endOfLine": "lf"                 // 换行符使用 LF
}
```

---

## 3. 命名规范

| 类型 | 命名风格 | 示例 |
|------|----------|------|
| 变量、参数、函数、方法 | `camelCase` | `userName`, `getUserById` |
| 常量（基本类型或不可变引用） | `UPPER_SNAKE_CASE` | `MAX_RETRY_COUNT` |
| 类、接口、类型别名、枚举 | `PascalCase` | `UserService`, `IUser` (不强制前缀) |
| 枚举成员 | `PascalCase` | `UserRole.Admin` |
| 私有属性/方法 | 不加下划线前缀，使用 `private` 关键字 | `private age` |
| 文件/文件夹名 | `kebab-case` | `user-profile.ts` |
| 布尔变量 | 使用 `is` / `has` / `should` / `can` 等前缀 | `isActive`, `hasPermission` |

```typescript
// ✅ 正确
const MAX_RETRIES = 3;
let userName = 'Alice';

interface UserProfile {
  id: number;
  name: string;
}

enum Status {
  Pending,
  Approved,
}

// ❌ 错误
const maxRetries = 3;  // 应为常量
let UserName = 'Alice';
```

---

## 4. 类型系统

### 4.1 始终启用 `strict` 模式
`tsconfig.json` 中必须启用 `"strict": true`。

### 4.2 避免使用 `any`
`any` 会破坏 TypeScript 的类型检查能力。使用 `unknown` 代替 `any`，并通过类型守卫收窄类型。

```typescript
// ❌ 错误
let data: any = fetchSomething();

// ✅ 正确
let data: unknown = fetchSomething();
if (typeof data === 'string') {
  console.log(data.toUpperCase());
}
```

### 4.3 显式声明函数返回类型
对于公共 API（导出的函数），应显式声明返回类型；内部辅助函数可依赖类型推断。

```typescript
// ✅ 正确
export function calculateTotal(price: number, tax: number): number {
  return price + tax;
}

// ✅ 允许（简单内部函数）
const double = (n: number) => n * 2;
```

### 4.4 优先使用 `interface` 而不是 `type`
对于对象类型，优先使用 `interface`，因为它更易于扩展和合并。使用 `type` 定义联合类型、元组、映射类型等。

```typescript
// ✅ 对象类型用 interface
interface User {
  id: number;
  name: string;
}

// ✅ 联合类型用 type
type Status = 'pending' | 'success' | 'error';
```

### 4.5 使用严格空值检查
启用 `strictNullChecks`，明确区分 `null` 和 `undefined`。避免不必要的可选链。

```typescript
// ✅ 明确可能为空
function getLength(str: string | null): number {
  return str?.length ?? 0;
}
```

### 4.6 谨慎使用类型断言
仅在确信类型无误时使用 `as` 或 `!`。优先使用类型守卫或代码逻辑收窄类型。

```typescript
// 不推荐
const el = document.getElementById('app') as HTMLDivElement;

// 推荐
const el = document.getElementById('app');
if (el instanceof HTMLDivElement) {
  // 安全使用
}
```

### 4.7 避免使用非空断言 (`!`)
除非万不得已（如已通过逻辑保证非空），否则应使用条件判断。

```typescript
// ❌ 危险
root.child!.name;

// ✅ 安全
if (root.child) {
  console.log(root.child.name);
}
```

---

## 5. 函数规范

### 5.1 参数数量
函数参数不宜超过 **3 个**，超过时应使用对象参数。

```typescript
// ❌ 差
function createUser(name: string, age: number, email: string, phone: string) {}

// ✅ 好
interface CreateUserParams {
  name: string;
  age: number;
  email: string;
  phone: string;
}
function createUser(params: CreateUserParams) {}
```

### 5.2 可选参数与默认值
将可选参数放在参数列表末尾，使用 `?` 或默认值。

```typescript
function greet(name: string, greeting: string = 'Hello'): string {
  return `${greeting}, ${name}`;
}
```

### 5.3 箭头函数 vs 函数声明
- 在组件或模块内，优先使用 **箭头函数**（避免 `this` 绑定问题）。
- 顶层工具函数可使用 `function` 声明（提升特性）。

### 5.4 函数重载
重载应保持实现签名简洁，且顺序由具体到宽泛。

```typescript
function process(input: string): string;
function process(input: number): number;
function process(input: string | number): string | number {
  // 实现逻辑
}
```

---

## 6. 类与面向对象

### 6.1 访问修饰符
显式声明 `public`、`private`、`protected`，默认不写时视为 `public`，但建议显式标注。

```typescript
class User {
  public id: number;
  private password: string;
  protected role: string;
  
  constructor(id: number, password: string) {
    this.id = id;
    this.password = password;
  }
}
```

### 6.2 只读属性
使用 `readonly` 修饰不会被重新赋值的属性。

```typescript
class Config {
  readonly apiUrl: string;
  constructor(url: string) {
    this.apiUrl = url;
  }
}
```

### 6.3 属性初始化
属性应在声明时或构造函数中初始化，避免 `undefined`。

```typescript
// ✅ 直接初始化或构造函数赋值
class Example {
  private value: number = 0;
  private name: string;
  constructor(name: string) {
    this.name = name;
  }
}
```

### 6.4 优先使用组合而非继承
避免深层继承体系，优先使用接口和依赖注入。

---

## 7. 模块与导入导出

### 7.1 使用 ES Modules 语法
使用 `import` / `export`，避免 `require` / `module.exports`。

```typescript
// ✅
import { something } from './module';
export function foo() {}

// ❌
const something = require('./module');
```

### 7.2 导入排序
分组排序：内置模块 → 外部库 → 相对路径，组间空行分隔。

```typescript
import express from 'express';
import fs from 'fs';

import { logger } from '@/utils/logger';
import { UserService } from '../services/user.service';

import './types';
```

### 7.3 避免默认导出与命名导出混用
尽量统一使用命名导出，使导入更明确。除非模块只有一个主要导出。

```typescript
// 推荐
export function add() {}
export const PI = 3.14;

// 可接受（单一导出）
export default class Calculator {}
```

### 7.4 路径别名
项目中使用路径别名（如 `@/`）简化导入，并在 `tsconfig.json` 中配置 `paths`。

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

---

## 8. 注释规范

### 8.1 使用 JSDoc 注释公共 API
所有导出的函数、类、接口应有 JSDoc 注释，且需紧邻注释的目标（若目标有装饰器的话需在第一个装饰器上面）。

```typescript
/**
 * 计算两个数的和。
 * @param a - 第一个加数
 * @param b - 第二个加数
 * @returns 两数之和
 * @example
 * add(1, 2) // 3
 */
export function add(a: number, b: number): number {
  return a + b;
}
```

### 8.2 行内注释
解释 **为什么** 这样做，而不是做了什么（代码本身应表达做了什么）。

```typescript
// ❌ 无意义注释
// 将计数器加1
counter++;

// ✅ 有用注释
// 使用setTimeout确保在DOM更新后执行回调
setTimeout(callback, 0);
```

### 8.3 TODO / FIXME 标记
使用标准前缀，并附上作者或日期。

```typescript
// TODO(zhang): 性能优化，考虑使用缓存
// FIXME: 修复边缘情况当用户未登录时的崩溃
```

---

## 9. 错误处理

### 9.1 使用自定义错误类
扩展 `Error` 类，增加额外的上下文信息。

```typescript
class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
```

### 9.2 捕获错误时进行类型守卫
因为 `catch` 中的错误可能是任何类型。

```typescript
try {
  // risky operation
} catch (err) {
  if (err instanceof Error) {
    console.error(err.message);
  } else {
    console.error('Unknown error', err);
  }
}
```

### 9.3 拒绝吞没异常
即使暂时不处理，也应记录或重新抛出。

```typescript
// ❌ 沉默失败
try {
  // ...
} catch (err) {}

// ✅ 至少记录日志
try {
  // ...
} catch (err) {
  console.error('Unexpected error:', err);
}
```

---

## 10. 异步编程

### 10.1 优先使用 `async/await` 而不是原始 `Promise` 链
`async/await` 使异步代码更易读。

```typescript
// ✅ 清晰
async function fetchUser(id: number): Promise<User> {
  const response = await fetch(`/user/${id}`);
  return response.json();
}

// ❌ 混乱（除非简单逻辑）
function fetchUser(id: number) {
  return fetch(`/user/${id}`).then(res => res.json());
}
```

### 10.2 异步函数始终返回 `Promise<T>`
不要使用 `PromiseLike`，明确类型。

### 10.3 并发操作使用 `Promise.all` 或 `Promise.allSettled`
按需选择。

```typescript
const [user, posts] = await Promise.all([
  fetchUser(),
  fetchPosts(),
]);
```

### 10.4 处理异步错误
在顶层调用处使用 `try/catch` 或 `.catch()`，避免未处理的 Promise 拒绝。

---

## 11.硬性要求

- 类、方法必须包含详细的文档注释，包含背景和使用场景等
- 关键变量、逻辑必须详细注释说明