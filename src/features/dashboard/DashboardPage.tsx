import type { ReactNode } from "react";
import { createTask, updateTask } from "@/api/db";
import { BudgetMeter } from "@/features/dashboard/components/BudgetMeter";
import { CashflowChart } from "@/features/dashboard/components/CashflowChart";
import { ProjectCardList } from "@/features/dashboard/components/ProjectCardList";
import { SummaryMetrics } from "@/features/dashboard/components/SummaryMetrics";
import { TodoList } from "@/features/dashboard/components/TodoList";
import { TopBar } from "@/features/dashboard/components/TopBar";
import { UpcomingDeadlines } from "@/features/dashboard/components/UpcomingDeadlines";
import { buildDashboardView } from "@/features/dashboard/dashboardMetrics";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import type { TaskPriority, TaskWithProject } from "@/features/dashboard/types";
import { DataFeedback } from "@/shared/components/DataFeedback";

function SectionLabel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-secondary"
    >
      {children}
    </h2>
  );
}

function toTaskInput(task: TaskWithProject, status: TaskWithProject["status"]) {
  return {
    title: task.title,
    description: task.description ?? "",
    status,
    priority: task.priority,
    deadline: task.deadline,
    projectId: task.projectId,
  };
}

export default function DashboardPage() {
  const metrics = useDashboardStore((state) => state.metrics);
  const projectsSummary = useDashboardStore((state) => state.projectsSummary);
  const cashflowData = useDashboardStore((state) => state.cashflowData);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);
  const fetchAll = useDashboardStore((state) => state.fetchAll);
  const showToast = useUIStore((state) => state.showToast);

  const view = buildDashboardView({
    metrics,
    projectsSummary,
    cashflowData,
    tasks,
    transactions,
  });

  const handleToggleTask = async (id: string, done: boolean) => {
    const task = useDashboardStore.getState().tasks.find((item) => item.id === id);
    if (!task) return;
    try {
      await updateTask(id, toTaskInput(task, done ? "todo" : "done"));
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update task.", "error");
    } finally {
      await fetchAll();
    }
  };

  const handleAddTask = async (title: string, priority: TaskPriority) => {
    try {
      await createTask({
        title,
        description: "",
        status: "todo",
        priority,
        deadline: null,
        projectId: null,
      });
      showToast("Task added.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add task.", "error");
    } finally {
      await fetchAll();
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <TopBar />

      <div className="space-y-6 px-8 pb-8 pt-4">
        <DataFeedback
          hasData={Boolean(metrics) || tasks.length > 0 || projectsSummary.length > 0}
        />

        <section aria-labelledby="summary-heading">
          <SectionLabel id="summary-heading">Top Row – Quick Summary Metrics</SectionLabel>
          <SummaryMetrics data={view.summary} />
        </section>

        <section aria-labelledby="projects-finances-heading">
          <SectionLabel id="projects-finances-heading">Projects &amp; Finances</SectionLabel>
          <div className="grid gap-4 xl:grid-cols-2">
            <ProjectCardList projects={view.projects} />
            <CashflowChart cashflow={view.cashflow} financeBudget={view.financeBudget} />
          </div>
        </section>

        <section aria-labelledby="todo-productivity-heading">
          <SectionLabel id="todo-productivity-heading">
            Smart To-Do List &amp; Productivity
          </SectionLabel>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[2.55fr_1fr_1fr]">
            <div className="lg:col-span-2 xl:col-span-1">
              <TodoList todos={view.todos} onToggle={handleToggleTask} onAdd={handleAddTask} />
            </div>
            <UpcomingDeadlines events={view.calendarEventDates} />
            <BudgetMeter budget={view.budget} />
          </div>
        </section>
      </div>
    </div>
  );
}
