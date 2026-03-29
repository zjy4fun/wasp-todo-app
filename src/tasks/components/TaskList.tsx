// =============================================================================
// TaskList.tsx — 任务列表组件
// =============================================================================
//
// 【Wasp 前端数据获取的核心模式】
// 传统 React 项目中获取数据需要：
//   1. 定义 fetch 函数
//   2. 配置 React Query 的 useQuery
//   3. 手动处理缓存失效（invalidateQueries）
//
// Wasp 中只需要：
//   import { getTasks, useQuery } from "wasp/client/operations";
//   const { data } = useQuery(getTasks);
//
// useQuery 是 Wasp 封装的 React Query hook，自动：
//   - 发送请求到 Wasp 生成的后端 API
//   - 管理 loading / error / success 状态
//   - 当相关 action 执行后自动刷新数据
// =============================================================================

import {
  deleteCompletedTasks,      // 从 wasp 自动生成的客户端操作中导入
  getTasks,                   // query 函数（用于 useQuery）
  useQuery,                   // Wasp 封装的 React Query hook
} from "wasp/client/operations";
import { Button } from "../../shared/components/Button";
import { TaskListItem } from "./TaskListItem";

export function TaskList() {
  // 【useQuery 的用法】
  // getTasks 对应 main.wasp 中的 query getTasks
  // Wasp 自动推导出返回类型是 TaskWithTags[]
  // 不需要传 URL、不需要配置、不需要写 fetch
  const { data: tasks, isLoading, isSuccess } = useQuery(getTasks);

  if (isLoading) {
    return <p>Loading...</p>;
  }

  if (!isSuccess) {
    return <p className="text-red-500">Error loading tasks.</p>;
  }

  const completedTasks = tasks.filter((task) => task.isDone);

  async function handleDeleteCompletedTasks() {
    try {
      // 【action 的调用方式】
      // 直接调用 deleteCompletedTasks()，就像调用普通函数
      // Wasp 在背后会：
      //   1. 发送 POST 请求到后端
      //   2. 执行 actions.ts 中的 deleteCompletedTasks 函数
      //   3. 成功后自动刷新 getTasks（因为都依赖 Task entity）
      //   4. 这个组件自动重新渲染，显示最新数据
      await deleteCompletedTasks();
    } catch (err: unknown) {
      window.alert(`Error while deleting tasks: ${String(err)}`);
    }
  }

  if (tasks.length === 0) {
    return <p className="text-neutral-500">No tasks found.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-col gap-2">
        {tasks.map((task) => (
          <TaskListItem task={task} key={task.id} />
        ))}
      </ul>
      <div className="flex h-5 items-center justify-between">
        <div className="text-sm text-neutral-500">
          <span>
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
          </span>
          <span className="mx-2">·</span>
          <span>{completedTasks.length} completed</span>
        </div>
        {completedTasks.length > 0 && (
          <Button
            className="flex items-center gap-2"
            size="sm"
            onClick={handleDeleteCompletedTasks}
          >
            Clear completed
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 -960 960 960"
              className="size-5 fill-black"
            >
              <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
            </svg>
          </Button>
        )}
      </div>
    </div>
  );
}
