// =============================================================================
// tasks/queries.ts — 任务查询（读操作）
// =============================================================================
//
// 【核心概念】
// 这个文件实现 main.wasp 中声明的 query getTasks 的具体逻辑。
//
// 【Wasp 的 Query 工作原理】
// 1. main.wasp 声明：query getTasks { fn: import ... , entities: [Task, Tag] }
// 2. Wasp 编译器自动生成：
//    - 后端：一个 Express API 端点 (GET /api/queries/getTasks)
//    - 前端：一个 useQuery hook，封装了 React Query
//    - 类型：GetTasks 类型自动从声明推导
// 3. 你只需要写这个函数的具体实现
//
// 【context 参数】
// Wasp 自动注入 context，包含：
//   - context.user: 当前登录用户（如果有的话）
//   - context.entities: Prisma 客户端，只包含 main.wasp 中声明的 entities
//     比如这里声明了 entities: [Task, Tag]，
//     所以 context.entities 只有 Task 和 Tag，没有 User
// =============================================================================

import { Tag, Task } from "wasp/entities";       // Prisma 自动生成的 TypeScript 类型
import { HttpError } from "wasp/server";          // Wasp 提供的 HTTP 错误类
import { type GetTasks } from "wasp/server/operations"; // Wasp 自动生成的函数类型

// 自定义类型：Task 关联了 tags 数据
export type TaskWithTags = Task & { tags: Tag[] };

// 【getTasks 实现】
// GetTasks<void, TaskWithTags[]> 的泛型含义：
//   第一个参数 void = 这个 query 不需要前端传参
//   第二个参数 TaskWithTags[] = 返回值类型
//
// 前端调用方式：
//   const { data: tasks } = useQuery(getTasks);  // 自动获得 TaskWithTags[] 类型
export const getTasks: GetTasks<void, TaskWithTags[]> = (_args, context) => {
  // 认证检查：如果用户未登录，返回 401
  if (!context.user) {
    throw new HttpError(401);
  }

  // 使用 Prisma 查询当前用户的所有任务
  // context.entities.Task 就是 Prisma 的 Task model 客户端
  return context.entities.Task.findMany({
    where: { user: { id: context.user.id } },  // 只查当前用户的任务
    orderBy: { createdAt: "desc" },              // 按创建时间倒序
    include: {
      tags: {                                     // 关联查询标签
        orderBy: { name: "asc" },                // 标签按名称排序
      },
    },
  });
};
