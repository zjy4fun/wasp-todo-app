// =============================================================================
// tasks/TasksPage.tsx — 任务列表主页面
// =============================================================================
//
// 【Wasp 的 Page 组件】
// main.wasp 中声明了：
//   page TasksPage { authRequired: true, component: import ... }
//
// 因为 authRequired: true，Wasp 会：
//   1. 自动检查用户是否登录
//   2. 未登录 → 重定向到 /login
//   3. 已登录 → 渲染这个组件，并自动把 user 对象作为 prop 传入
//
// 所以你不需要自己写认证守卫、路由守卫、重定向逻辑。
// =============================================================================

import { type AuthUser } from "wasp/auth";        // Wasp 自动生成的用户类型
import { CreateTaskForm } from "./components/CreateTaskForm";
import { TaskList } from "./components/TaskList";

// user prop 是 Wasp 自动注入的，因为 authRequired: true
export const TasksPage = ({ user }: { user: AuthUser }) => {
  return (
    <div className="flex flex-col items-center gap-8 px-8 py-12">
      {/* 显示当前用户的用户名 */}
      <h1 className="text-4xl font-bold">{`${user.username}'s tasks`}</h1>
      <div className="flex w-full flex-col items-center gap-6">
        {/* 创建任务的表单 */}
        <section className="card flex w-full max-w-3xl flex-col gap-6 p-4 lg:p-6">
          <CreateTaskForm />
        </section>
        {/* 任务列表 */}
        <section className="card flex w-full max-w-3xl flex-col gap-6 p-4 lg:p-6">
          <TaskList />
        </section>
      </div>
    </div>
  );
};
