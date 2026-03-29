// =============================================================================
// tasks/actions.ts — 任务操作（写操作：创建、更新、删除）
// =============================================================================
//
// 【核心概念】
// 这个文件实现 main.wasp 中声明的 action（createTask, updateTaskStatus, deleteCompletedTasks）
//
// 【Query vs Action 的区别】
// - Query（查询）：只读，GET 请求，有缓存
// - Action（操作）：可写，POST 请求，执行后会自动让相关 query 的缓存失效
//
// 【自动缓存失效 —— Wasp 最强大的特性之一】
// 举个例子：
//   1. main.wasp 中 createTask 声明了 entities: [Task]
//   2. main.wasp 中 getTasks 也声明了 entities: [Task, Tag]
//   3. 当 createTask 执行成功后，Wasp 发现 getTasks 也依赖 Task
//   4. 所以自动重新执行 getTasks，前端数据自动刷新
//
// 你不需要手动调用 refetch 或 invalidateQueries！
// 传统 React Query 中你需要写：queryClient.invalidateQueries(['tasks'])
// Wasp 通过 entities 声明自动帮你做了这件事。
// =============================================================================

import { type Tag, type Task } from "wasp/entities";
import { HttpError } from "wasp/server";
import {
  DeleteCompletedTasks,
  type CreateTask,
  type UpdateTaskStatus,
} from "wasp/server/operations";

// === 创建任务 ===

// 定义 createTask 的参数类型
// Pick<Task, "description"> 表示从 Task 类型中只取 description 字段
// 加上 tagIds 表示创建时可以关联标签
type CreateTaskArgs = Pick<Task, "description"> & {
  tagIds: Tag["id"][];
};

// CreateTask<CreateTaskArgs, Task> 的泛型含义：
//   第一个参数 = 前端传入的参数类型
//   第二个参数 = 返回值类型
//
// 前端调用方式：
//   await createTask({ description: "买菜", tagIds: ["tag-id-1"] });
//   调用后，getTasks 会自动刷新（因为都依赖 Task entity）
export const createTask: CreateTask<CreateTaskArgs, Task> = async (
  { description, tagIds },
  context,
) => {
  if (!context.user) {
    throw new HttpError(401);
  }

  // Prisma 的 create 操作
  // connect 用于建立关联关系（而不是创建新记录）
  return context.entities.Task.create({
    data: {
      description,
      isDone: false,
      user: {
        connect: {
          id: context.user.id,     // 关联到当前用户
        },
      },
      tags: {
        connect: tagIds.map((tag) => ({
          id: tag,                  // 关联已有的标签
        })),
      },
    },
  });
};

// === 更新任务状态（完成/未完成）===

type UpdateTaskStatusArgs = Pick<Task, "id" | "isDone">;

// 前端调用方式：
//   await updateTaskStatus({ id: "task-id", isDone: true });
export const updateTaskStatus: UpdateTaskStatus<UpdateTaskStatusArgs> = async (
  { id, isDone },
  context,
) => {
  if (!context.user) {
    throw new HttpError(401);
  }

  return context.entities.Task.update({
    where: { id },
    data: { isDone },
  });
};

// === 批量删除已完成的任务 ===

// 前端调用方式：
//   await deleteCompletedTasks();
//   调用后，TaskList 组件会自动刷新（getTasks 自动重新查询）
export const deleteCompletedTasks: DeleteCompletedTasks = async (
  _args,
  context,
) => {
  if (!context.user) {
    throw new HttpError(401);
  }

  // deleteMany = 批量删除，返回删除的记录数
  return context.entities.Task.deleteMany({
    where: {
      userId: context.user.id,
      isDone: true,              // 只删除已完成的
    },
  });
};
