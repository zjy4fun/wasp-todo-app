// =============================================================================
// TaskListItem.tsx — 单个任务项组件
// =============================================================================
//
// 展示一个任务的信息：描述、完成状态、创建日期、标签。
// 点击 checkbox 时调用 updateTaskStatus action 更新任务状态。
//
// 注意这里导入 updateTaskStatus 的方式：
//   import { updateTaskStatus } from "wasp/client/operations";
//
// 这不是直接导入 actions.ts 的函数，而是 Wasp 生成的客户端版本。
// Wasp 生成的版本会：
//   1. 把参数序列化
//   2. 发送 POST 请求到后端
//   3. 后端执行 actions.ts 中的实际逻辑
//   4. 成功后通知 React Query 刷新相关缓存
// =============================================================================

import { ChangeEvent } from "react";
import { twJoin } from "tailwind-merge";
import { updateTaskStatus } from "wasp/client/operations";
import { TagLabel } from "../../tags/components/TagLabel";
import { TaskWithTags } from "../queries";

interface TaskListItemProps {
  task: TaskWithTags;   // 包含 tags 的完整任务对象
}

export function TaskListItem({ task }: TaskListItemProps) {
  // 切换任务完成状态
  async function setTaskDone(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    try {
      // 调用 action：更新任务的 isDone 字段
      // 调用后 getTasks 会自动刷新 → TaskList 自动更新
      await updateTaskStatus({
        id: task.id,
        isDone: event.currentTarget.checked,
      });
    } catch (err: unknown) {
      window.alert(`Error while updating task: ${String(err)}`);
    }
  }

  return (
    <li>
      <label
        className={twJoin(
          "card flex w-full flex-wrap items-center justify-between gap-4 rounded-lg px-6 py-3",
          // 已完成的任务用不同背景色
          task.isDone ? "bg-primary-50" : "bg-neutral-50",
        )}
      >
        <div className="flex min-w-0 items-center gap-4">
          {/* checkbox：勾选/取消勾选 → 触发 updateTaskStatus action */}
          <input
            type="checkbox"
            className="h-5 w-5 shrink-0 accent-primary-500"
            checked={task.isDone}
            onChange={setTaskDone}
          />
          <div className="flex min-w-0 flex-col wrap-break-word">
            <p>{task.description}</p>
            <span className="text-xs text-neutral-500">
              {task.createdAt.toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* 显示任务关联的标签 */}
        <ul className="flex flex-wrap gap-x-2">
          {task.tags.map((tag) => (
            <li key={tag.id}>
              <TagLabel tag={tag} isActive={true} size="tiny" />
            </li>
          ))}
        </ul>
      </label>
    </li>
  );
}
