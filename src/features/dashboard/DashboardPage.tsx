import { createTask, updateTask } from "@/api/db";
import { ActiveProjects } from "@/features/dashboard/components/ActiveProjects";
import { CashflowChart } from "@/features/dashboard/components/CashflowChart";
import { OverdueTasks } from "@/features/dashboard/components/OverdueTasks";
import { ProgressCard } from "@/features/dashboard/components/ProgressCard";
import { RecentTransactions } from "@/features/dashboard/components/RecentTransactions";
import { SummaryCard } from "@/features/dashboard/components/SummaryCard";
import { TopBar } from "@/features/dashboard/components/TopBar";
import { UpcomingTasks } from "@/features/dashboard/components/UpcomingTasks";
import { buildDashboardView } from "@/features/dashboard/dashboardMetrics";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import type { TaskPriority, TaskStatus } from "@/features/dashboard/types";
import { DataFeedback } from "@/shared/components/DataFeedback";

export default function DashboardPage() {
  const metrics = useDashboardStore((state) => state.metrics);
  const projectsSummary = useDashboardStore((state) => state.projectsSummary);
  const cashflowData = useDashboardStore((state) => state.cashflowData);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);
  const fetchAll = useDashboardStore((state) => state.fetchAll);
  const showToast = useUIStore((state) => state.showToast);

  const view = buildDashboardView({ metrics, projectsSummary, cashflowData, tasks, transactions });

  const setTaskStatus = async (id: string, status: TaskStatus): Promise<boolean> => {
    const task = useDashboardStore.getState().tasks.find((item) => item.id === id);
    if (!task) return false;
    try {
      await updateTask(id, {
        title: task.title,
        description: task.description ?? "",
        status,
        priority: task.priority,
        deadline: task.deadline,
        projectId: task.projectId,
      });
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Tugas gagal diperbarui.", "error");
      return false;
    } finally {
      await fetchAll();
    }
  };

  // Tugas selesai langsung hilang dari Dashboard, jadi toast-nya membawa tombol urungkan.
  const handleComplete = async (id: string) => {
    const previous = useDashboardStore.getState().tasks.find((item) => item.id === id)?.status;
    if (!previous || !(await setTaskStatus(id, "done"))) return;
    showToast("Tugas selesai.", "success", {
      label: "Urungkan",
      run: () => void setTaskStatus(id, previous),
    });
  };

  const handleAddTask = async (
    title: string,
    priority: TaskPriority,
    deadline: string | null,
  ): Promise<boolean> => {
    try {
      await createTask({
        title,
        description: "",
        status: "todo",
        priority,
        deadline,
        projectId: null,
      });
      showToast("Tugas ditambahkan.");
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Tugas gagal ditambahkan.", "error");
      return false;
    } finally {
      await fetchAll();
    }
  };

  return (
    // 1px dikurangi agar pembulatan tinggi baris tidak memunculkan scrollbar.
    <div className="flex min-h-[calc(100%-1px)] flex-col gap-4 px-6 pb-4 pt-5">
      <TopBar />

      <DataFeedback hasData={Boolean(metrics) || tasks.length > 0 || projectsSummary.length > 0} />

      <div className="grid flex-1 gap-4 min-[1180px]:max-h-[960px] min-[1180px]:grid-rows-[minmax(244px,244fr)_minmax(208px,208fr)_minmax(208px,208fr)]">
        <div className="grid gap-4 lg:grid-cols-2 min-[1180px]:grid-cols-[340fr_372fr_272fr] lg:max-[1179px]:[&>*:nth-child(2)]:order-last lg:max-[1179px]:[&>*:nth-child(2)]:col-span-2">
          <SummaryCard data={view.summary} />
          <CashflowChart cashflow={view.cashflow} balance={view.balance} />
          <ProgressCard data={view.progress} />
        </div>

        <div className="grid gap-4 min-[1180px]:grid-cols-[340fr_660fr]">
          <UpcomingTasks
            total={view.upcoming.total}
            tasks={view.upcoming.items}
            onComplete={handleComplete}
          />
          <OverdueTasks
            total={view.overdue.total}
            tasks={view.overdue.items}
            onComplete={handleComplete}
            onAdd={handleAddTask}
          />
        </div>

        <div className="grid gap-4 min-[1180px]:grid-cols-[672fr_328fr]">
          <ActiveProjects projects={view.projects} />
          <RecentTransactions transactions={view.transactions} />
        </div>
      </div>
    </div>
  );
}
