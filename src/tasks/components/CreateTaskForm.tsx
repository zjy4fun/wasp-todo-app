// =============================================================================
// CreateTaskForm.tsx — 创建任务的表单组件
// =============================================================================
//
// 【这个组件展示了 Wasp 前端的完整数据流】
//
// 1. useQuery(getTags) → 从后端获取所有标签（自动缓存、自动刷新）
// 2. 用户填写表单
// 3. createTask(data) → 调用后端 action 创建任务
// 4. 创建成功后：
//    - getTasks query 自动刷新（因为 createTask 声明了 entities: [Task]）
//    - TaskList 组件自动更新显示新任务
//    - 不需要手动 setState、不需要 refetch、不需要 invalidateQueries
//
// 这就是 Wasp 的"声明式全栈"理念：
// 你声明数据依赖关系，框架自动处理数据同步。
// =============================================================================

import { useCallback } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { createTask, getTags, useQuery } from "wasp/client/operations";
import { Tag } from "wasp/entities";
import { Button } from "../../shared/components/Button";
import { Input } from "../../shared/components/Input";
import { CreateTagDialog } from "../../tags/components/CreateTagDialog";
import { TagLabel } from "../../tags/components/TagLabel";

interface CreateTaskFormValues {
  description: string;
  tagIds: string[];
}

export function CreateTaskForm() {
  // 获取所有标签（用于标签选择器）
  const { data: tags } = useQuery(getTags);

  // react-hook-form 管理表单状态
  const { handleSubmit, getValues, setValue, watch, control, reset } =
    useForm<CreateTaskFormValues>({
      defaultValues: {
        description: "",
        tagIds: [],
      },
    });

  // 表单提交：调用 Wasp action 创建任务
  const onSubmit: SubmitHandler<CreateTaskFormValues> = async (data, event) => {
    event?.stopPropagation();

    try {
      // 调用 createTask action
      // Wasp 会自动：POST 到后端 → 执行 actions.ts 的 createTask → 刷新 getTasks
      await createTask(data);
    } catch (err: unknown) {
      window.alert(`Error while creating task: ${String(err)}`);
    } finally {
      reset();  // 重置表单
    }
  };

  // 切换标签选中状态
  const toggleTag = useCallback(
    function toggleTag(id: Tag["id"]) {
      const tagIds = getValues("tagIds");
      if (tagIds.includes(id)) {
        setValue(
          "tagIds",
          tagIds.filter((tagId) => tagId !== id),
        );
      } else {
        setValue("tagIds", [...tagIds, id]);
      }
    },
    [getValues, setValue],
  );

  const tagIds = watch("tagIds");

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex w-full flex-col gap-6"
      id="create-task"
    >
      <h2 className="text-xl font-semibold">Create a new task</h2>

      {/* 任务描述输入框 */}
      <Controller
        name="description"
        control={control}
        rules={{
          required: { value: true, message: "Description is required" },
        }}
        render={({ field, fieldState }) => (
          <Input
            label="Description"
            placeholder="What do I need to do?"
            fieldState={fieldState}
            {...field}
          />
        )}
      />

      {/* 标签选择器 */}
      <div className="flex flex-col gap-2">
        <span className="label">Select tags</span>
        <div className="flex flex-wrap gap-4">
          {tags && tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag.id}>
                  <button type="button" onClick={() => toggleTag(tag.id)}>
                    <TagLabel
                      tag={tag}
                      isActive={tagIds.includes(tag.id)}
                      showColorCircle
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {/* 创建新标签的弹窗 */}
          <CreateTagDialog />
        </div>
      </div>

      <Button type="submit" className="self-end">
        Create
      </Button>
    </form>
  );
}
