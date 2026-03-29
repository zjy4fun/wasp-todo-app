# Wasp Todo App — 学习笔记

这是一个用 [Wasp](https://wasp.sh) 全栈框架创建的 Todo 应用，代码中加了详细的中文注释，用于学习 Wasp 的核心概念。

## Wasp 是什么？

Wasp 是一个**声明式全栈 Web 框架**。你用一个 `.wasp` 配置文件描述应用结构，Wasp 编译器自动生成完整的前后端代码。

**传统方式**：你需要手动配置路由、认证、API、数据库、缓存刷新……  
**Wasp 方式**：你声明"我要什么"，框架帮你搞定。

## 为什么说它对 AI 友好？

1. **声明式** — AI 只需修改 `main.wasp` + 业务实现文件，不需要处理胶水代码
2. **强约定** — 文件结构固定，AI 知道代码该放哪
3. **单文件上下文** — `main.wasp` 一个文件就能理解整个应用架构
4. **Schema 驱动** — 改 `schema.prisma`，前后端类型自动更新

## 项目结构

```
todo-app/
├── main.wasp              ← 🧠 核心！整个应用的声明文件
├── schema.prisma          ← 📦 数据模型定义（数据库表结构）
├── package.json           ← 📦 前端依赖
├── src/
│   ├── App.tsx            ← 根组件（全局布局）
│   ├── tasks/
│   │   ├── TasksPage.tsx      ← 任务页面
│   │   ├── queries.ts         ← 查询逻辑（读数据）
│   │   ├── actions.ts         ← 操作逻辑（写数据）
│   │   └── components/
│   │       ├── TaskList.tsx        ← 任务列表
│   │       ├── TaskListItem.tsx    ← 单个任务
│   │       └── CreateTaskForm.tsx  ← 创建任务表单
│   ├── tags/              ← 标签功能（类似 tasks 的结构）
│   ├── auth/              ← 认证页面（登录、注册、找回密码等）
│   └── shared/            ← 通用组件（Button, Input 等）
└── public/                ← 静态资源
```

## 核心概念

### 1. main.wasp — 应用的大脑

```wasp
app todoApp { ... }          // 全局配置（认证、邮件、标题等）
route TasksRoute { ... }     // URL → 页面的映射
page TasksPage { ... }       // 页面组件 + 是否需要认证
query getTasks { ... }       // 读操作声明
action createTask { ... }    // 写操作声明
```

**一个文件就能看清整个应用的骨架。**

### 2. Query 和 Action — Wasp 的 RPC 机制

| | Query | Action |
|---|---|---|
| 用途 | 读数据 | 写数据 |
| HTTP | GET | POST |
| 缓存 | 有（React Query） | 无（但会触发 Query 刷新） |
| 前端用法 | `useQuery(getTasks)` | `await createTask(data)` |

**最强特性：自动缓存失效**
- `createTask` 声明了 `entities: [Task]`
- `getTasks` 也声明了 `entities: [Task, Tag]`
- 当 `createTask` 执行成功，`getTasks` 自动重新查询
- 前端自动更新，**不需要手动 refetch**

### 3. Prisma — 数据层

`schema.prisma` 定义数据表，Wasp 把 Prisma 客户端注入到 query/action 的 `context` 中：

```typescript
// 在 query/action 中直接操作数据库
context.entities.Task.findMany({ ... })
context.entities.Task.create({ data: { ... } })
```

### 4. 认证 — 零配置

在 `main.wasp` 中声明 `auth: { methods: { email: { ... } } }`，Wasp 自动提供：
- 注册/登录/登出
- 邮箱验证
- 密码重置
- Session 管理
- 路由守卫（`authRequired: true`）

## 数据流示意

```
用户点击 checkbox
       ↓
TaskListItem 调用 updateTaskStatus({ id, isDone })
       ↓
Wasp 发送 POST 请求到后端
       ↓
actions.ts 中的 updateTaskStatus 执行 Prisma 更新
       ↓
Wasp 发现 updateTaskStatus 修改了 Task entity
       ↓
getTasks query（也依赖 Task entity）自动重新执行
       ↓
TaskList 组件收到新数据，自动重新渲染
```

**整个过程你只写了一行代码：`await updateTaskStatus({ id, isDone })`**

## 如何运行

```bash
# 安装 Wasp CLI
npm install -g @wasp.sh/wasp-cli

# 进入项目
cd todo-app

# 初始化数据库
wasp db migrate-dev

# 启动开发服务器
wasp start
```

## 学习建议

按这个顺序阅读代码：

1. **`main.wasp`** — 先看整体架构
2. **`schema.prisma`** — 理解数据模型
3. **`src/tasks/queries.ts`** — 看后端如何查询
4. **`src/tasks/actions.ts`** — 看后端如何写数据
5. **`src/tasks/components/TaskList.tsx`** — 看前端如何获取和展示数据
6. **`src/tasks/components/CreateTaskForm.tsx`** — 看前端如何调用写操作

每个文件都有详细的中文注释，解释了 Wasp 在背后做了什么。
