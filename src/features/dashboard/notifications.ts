import { differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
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
  if (daysLeft < 0) {
    const overdue = Math.abs(daysLeft);
    return `Overdue by ${overdue} day${overdue === 1 ? "" : "s"}`;
  }
  if (daysLeft === 0) return "Due today";
  return `Due in ${daysLeft} day${daysLeft === 1 ? "" : "s"} (${format(date, "MMM d")})`;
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
        detail: `${detail} · ${task.projectName ?? "Personal"}`,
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
        title: `Project: ${project.name}`,
        detail: `${detail} deadline`,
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
      title: "Over budget this month",
      detail: `Expenses exceed income by ${formatRupiah(
        metrics.expenseThisMonth - metrics.incomeThisMonth,
      )}`,
      to: "/finance",
      tone: "danger",
    });
  }

  return notifications;
}
