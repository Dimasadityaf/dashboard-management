import { differenceInCalendarDays, format, parseISO } from "date-fns";
import {
  formatDate,
  formatDayMonth,
  formatMonthName,
  getMonthShort,
} from "@/shared/utils/dateHelpers";
import { formatCompact, formatRupiah } from "@/shared/utils/formatRupiah";
import type {
  CashflowPoint,
  DashboardMetrics,
  ProjectWithStats,
  TaskWithProject,
  TransactionWithProject,
} from "./types";

export const UPCOMING_LIMIT = 4;
export const OVERDUE_LIMIT = 2;
export const PROJECT_LIMIT = 2;
export const TRANSACTION_LIMIT = 3;

export interface SummaryData {
  doneTasks: number;
  totalTasks: number;
  activeProjects: number;
  openTasks: number;
  importantTasks: number;
  overdueTasks: number;
}

/** Persentase untuk tiga cincin di kartu Progres. Anggaran bisa lebih dari 100. */
export interface ProgressData {
  tasks: number;
  budget: number;
  projects: number;
}

export interface ChartPoint {
  month: string;
  income: number;
  expense: number;
}

export interface BalanceData {
  month: string;
  amount: string;
}

export interface UpcomingTask {
  id: string;
  title: string;
  due: string;
}

export interface OverdueTask {
  id: string;
  title: string;
  project: string;
  daysLate: number;
}

export interface DashboardProject {
  id: string;
  name: string;
  due: string;
  done: number;
  total: number;
  next: string | null;
  budget: string;
}

export interface RecentTransaction {
  id: string;
  label: string;
  amount: string;
}

export interface DashboardView {
  summary: SummaryData;
  progress: ProgressData;
  cashflow: ChartPoint[];
  balance: BalanceData;
  upcoming: { total: number; items: UpcomingTask[] };
  overdue: { total: number; items: OverdueTask[] };
  projects: DashboardProject[];
  transactions: RecentTransaction[];
}

type DatedTask = TaskWithProject & { deadline: string };

function percentOf(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export function buildDashboardView(input: {
  metrics: Pick<DashboardMetrics, "incomeThisMonth" | "expenseThisMonth"> | null;
  projectsSummary: ProjectWithStats[];
  cashflowData: CashflowPoint[];
  tasks: TaskWithProject[];
  transactions: TransactionWithProject[];
  today?: Date;
}): DashboardView {
  const { metrics, projectsSummary, cashflowData, tasks, transactions } = input;
  const today = input.today ?? new Date();
  const todayKey = format(today, "yyyy-MM-dd");

  const income = metrics?.incomeThisMonth ?? 0;
  const expense = metrics?.expenseThisMonth ?? 0;
  const activeProjects = projectsSummary.filter((project) => project.status === "aktif");
  const openTasks = tasks.filter((task) => task.status !== "done");
  const doneTasks = tasks.length - openTasks.length;

  const datedTasks = openTasks
    .filter((task): task is DatedTask => Boolean(task.deadline))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const overdueTasks = datedTasks.filter((task) => task.deadline < todayKey);
  const upcomingTasks = datedTasks.filter((task) => task.deadline >= todayKey);

  const averageProgress =
    activeProjects.length > 0
      ? Math.round(
          activeProjects.reduce((sum, project) => sum + project.progress, 0) /
            activeProjects.length,
        )
      : 0;

  return {
    summary: {
      doneTasks,
      totalTasks: tasks.length,
      activeProjects: activeProjects.length,
      openTasks: openTasks.length,
      importantTasks: openTasks.filter((task) => task.priority === "tinggi").length,
      overdueTasks: overdueTasks.length,
    },
    progress: {
      tasks: percentOf(doneTasks, tasks.length),
      // Tanpa pemasukan, pengeluaran berapa pun sudah melewati anggaran.
      budget: income > 0 ? percentOf(expense, income) : expense > 0 ? 100 : 0,
      projects: averageProgress,
    },
    cashflow: cashflowData.map((point) => ({
      month: getMonthShort(point.month),
      income: point.income,
      expense: point.expense,
    })),
    balance: { month: formatMonthName(today), amount: formatRupiah(income - expense) },
    upcoming: {
      total: upcomingTasks.length,
      items: upcomingTasks.slice(0, UPCOMING_LIMIT).map((task) => ({
        id: task.id,
        title: task.title,
        due: task.deadline === todayKey ? "Hari ini" : formatDayMonth(task.deadline),
      })),
    },
    overdue: {
      total: overdueTasks.length,
      items: overdueTasks.slice(0, OVERDUE_LIMIT).map((task) => ({
        id: task.id,
        title: task.title,
        project: task.projectName ?? "Pribadi",
        daysLate: differenceInCalendarDays(today, parseISO(task.deadline)),
      })),
    },
    projects: activeProjects.slice(0, PROJECT_LIMIT).map((project) => {
      const next =
        upcomingTasks.find((task) => task.projectId === project.id) ??
        openTasks.find((task) => task.projectId === project.id);
      return {
        id: project.id,
        name: project.name,
        due: formatDate(project.deadline),
        done: project.taskDone,
        total: project.taskTotal,
        next: next?.title ?? null,
        budget: `Rp ${formatCompact(project.budgetUsed)} terpakai dari Rp ${formatCompact(project.totalBudget)}`,
      };
    }),
    transactions: transactions
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, TRANSACTION_LIMIT)
      .map((transaction) => ({
        id: transaction.id,
        label: transaction.description,
        amount: `${transaction.type === "pengeluaran" ? "-" : "+"}${formatRupiah(transaction.amount)}`,
      })),
  };
}
