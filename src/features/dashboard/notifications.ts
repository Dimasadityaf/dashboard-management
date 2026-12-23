import { differenceInCalendarDays, isValid, parseISO } from "date-fns";
import { formatDayMonth } from "@/shared/utils/dateHelpers";
import { formatRupiah } from "@/shared/utils/formatRupiah";
import type { ProjectWithStats, TaskWithProject } from "./types";

export interface DashboardNotification {
  id: string;
  title: string;
  detail: string;
  to: string;
  tone: "danger" | "warning";
}

function describeDeadline(date: Date, today: Date): string | null {
  const daysLeft = differenceInCalendarDays(date, today);
  if (daysLeft > 7) return null;
  if (daysLeft < 0) return `Terlambat ${Math.abs(daysLeft)} hari`;
  if (daysLeft === 0) return "Tenggat hari ini";
  return `Tenggat ${daysLeft} hari lagi (${formatDayMonth(date)})`;
}

export function buildNotifications(input: {
  metrics: { incomeThisMonth: number; expenseThisMonth: number } | null;
  projectsSummary: ProjectWithStats[];
  tasks: TaskWithProject[];
  today?: Date;
}): DashboardNotification[] {
  const today = input.today ?? new Date();
  const dated: { sortKey: number; notification: DashboardNotification }[] = [];

  for (const task of input.tasks) {
    if (task.status === "done" || !task.deadline) continue;
    const date = parseISO(task.deadline);
    if (!isValid(date)) continue;
    const detail = describeDeadline(date, today);
    if (!detail) continue;
    const daysLeft = differenceInCalendarDays(date, today);
    dated.push({
      sortKey: daysLeft,
      notification: {
        id: `task-${task.id}`,
        title: task.title,
        detail: `${detail}, ${task.projectName ?? "Pribadi"}`,
        to: "/todos",
        tone: daysLeft < 0 ? "danger" : "warning",
      },
    });
  }

  for (const project of input.projectsSummary) {
    if (project.status !== "aktif" || !project.deadline) continue;
    const date = parseISO(project.deadline);
    if (!isValid(date)) continue;
    const detail = describeDeadline(date, today);
    if (!detail) continue;
    const daysLeft = differenceInCalendarDays(date, today);
    dated.push({
      sortKey: daysLeft,
      notification: {
        id: `project-${project.id}`,
        title: `Proyek: ${project.name}`,
        detail,
        to: "/projects",
        tone: daysLeft < 0 ? "danger" : "warning",
      },
    });
  }

  const notifications = dated
    .sort((a, b) => a.sortKey - b.sortKey)
    .map((item) => item.notification);

  const metrics = input.metrics;
  if (metrics && metrics.expenseThisMonth > metrics.incomeThisMonth) {
    notifications.push({
      id: "over-budget",
      title: "Pengeluaran melebihi pemasukan",
      detail: `Selisih bulan ini ${formatRupiah(
        metrics.expenseThisMonth - metrics.incomeThisMonth,
      )}`,
      to: "/finance",
      tone: "danger",
    });
  }

  return notifications;
}
