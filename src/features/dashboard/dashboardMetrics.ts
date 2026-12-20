import { format, isValid, parseISO } from "date-fns";
import { formatRupiah } from "@/shared/utils/formatRupiah";
import type {
  CashflowPoint,
  DashboardMetrics,
  ProjectWithStats,
  TaskPriority,
  TaskWithProject,
  TransactionWithProject,
} from "./types";

export interface SummaryData {
  activeProjects: { count: number; label: string; subtitle: string; percent: number };
  todayTasks: { done: number; total: number; label: string; urgentText: string; percent: number };
  financialHealth: {
    value: string;
    change: string;
    changeLabel: string;
    income: string;
    expenses: string;
    sparkline: number[];
  };
}

export interface DashboardProject {
  id: string;
  name: string;
  progress: number;
  milestone: string;
  due: string;
}

export interface ChartPoint {
  month: string;
  income: number;
  expense: number;
}

export interface RecentTransaction {
  id: string;
  label: string;
  amount: string;
  negative?: boolean;
}

export interface FinanceBudget {
  title: string;
  amount: string;
  change: string;
  changeLabel: string;
  percent: number;
  transactions: RecentTransaction[];
}

export type TodoCategoryTone = "project" | "finance" | "documentation";
export type TodoTagTone = "priority" | "time" | "pending" | "neutral";

export interface TodoDisplay {
  id: string;
  title: string;
  done: boolean;
  category?: { label: string; tone: TodoCategoryTone };
  tag?: { label: string; tone: TodoTagTone };
}

export interface BudgetCategory {
  label: string;
  amount: string;
}

export interface BudgetSummary {
  spent: string;
  total: string;
  percent: number;
  status: string;
  categories: BudgetCategory[];
}

export interface DashboardView {
  summary: SummaryData;
  projects: DashboardProject[];
  cashflow: ChartPoint[];
  financeBudget: FinanceBudget;
  todos: TodoDisplay[];
  calendarEventDates: string[];
  budget: BudgetSummary;
}

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  tinggi: "High Priority",
  sedang: "Medium",
  rendah: "Low",
};

function parseLocalDate(value: string | null): Date | null {
  if (!value) return null;
  const date = parseISO(value);
  return isValid(date) ? date : null;
}

function formatShortDate(value: string | null, fallback = "-"): string {
  const date = parseLocalDate(value);
  return date ? format(date, "MMM d") : fallback;
}

function formatMonthShort(month: string): string {
  const [year, monthNum] = month.split("-").map(Number);
  const date = new Date(year, monthNum - 1, 1);
  return isValid(date) ? format(date, "MMM") : month;
}

function toTodoDisplay(task: TaskWithProject): TodoDisplay {
  const category = task.projectName
    ? { label: task.projectName, tone: "project" as const }
    : { label: "Personal", tone: "documentation" as const };

  let tag: TodoDisplay["tag"];
  if (task.priority === "tinggi" && task.status !== "done") {
    tag = { label: PRIORITY_LABEL.tinggi, tone: "priority" };
  } else if (task.deadline) {
    tag = { label: formatShortDate(task.deadline), tone: "time" };
  } else if (task.status === "in-progress") {
    tag = { label: "In Progress", tone: "pending" };
  } else if (task.status === "done") {
    tag = { label: "Done", tone: "neutral" };
  } else {
    tag = { label: PRIORITY_LABEL[task.priority], tone: "neutral" };
  }

  return {
    id: task.id,
    title: task.title,
    done: task.status === "done",
    category,
    tag,
  };
}

export function buildDashboardView(input: {
  metrics: Omit<DashboardMetrics, "cashflowData"> | null;
  projectsSummary: ProjectWithStats[];
  cashflowData: CashflowPoint[];
  tasks: TaskWithProject[];
  transactions: TransactionWithProject[];
}): DashboardView {
  const { metrics, projectsSummary, cashflowData, tasks, transactions } = input;
  const activeProjects = projectsSummary.filter((project) => project.status === "aktif");
  const today = new Date();
  const todayKey = format(today, "yyyy-MM-dd");
  const currentMonth = format(today, "yyyy-MM");

  const incomeThisMonth = metrics?.incomeThisMonth ?? 0;
  const expenseThisMonth = metrics?.expenseThisMonth ?? 0;
  const doneTasks = tasks.filter((task) => task.status === "done").length;
  const urgentTasks = tasks.filter(
    (task) => task.status !== "done" && task.priority === "tinggi",
  ).length;
  const upcomingMilestones = tasks.filter(
    (task) => task.status !== "done" && task.deadline !== null && task.deadline >= todayKey,
  ).length;
  const averageProgress =
    activeProjects.length > 0
      ? Math.round(
          activeProjects.reduce((sum, project) => sum + project.progress, 0) /
            activeProjects.length,
        )
      : 0;

  const netThisMonth = incomeThisMonth - expenseThisMonth;
  const previousPoint = cashflowData[cashflowData.length - 2];
  const netPrevious = previousPoint ? previousPoint.income - previousPoint.expense : 0;
  const changePercent =
    netPrevious !== 0 ? ((netThisMonth - netPrevious) / Math.abs(netPrevious)) * 100 : 0;
  const changeText = `${changePercent >= 0 ? "+" : ""}${changePercent.toFixed(1)}%`;

  const projects: DashboardProject[] = activeProjects.slice(0, 3).map((project) => {
    const projectTasks = tasks
      .filter((task) => task.projectId === project.id && task.status !== "done")
      .sort((a, b) => (a.deadline ?? "9999-12-31").localeCompare(b.deadline ?? "9999-12-31"));
    const nextTask =
      projectTasks.find((task) => task.deadline !== null && task.deadline >= todayKey) ??
      projectTasks[0];
    return {
      id: project.id,
      name: project.name,
      progress: Math.min(100, Math.max(0, project.progress)),
      milestone: nextTask?.title ?? "No milestone",
      due: formatShortDate(project.deadline),
    };
  });

  const cashflow: ChartPoint[] = cashflowData.map((point) => ({
    month: formatMonthShort(point.month),
    income: point.income,
    expense: point.expense,
  }));

  const recentTransactions: RecentTransaction[] = transactions
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .map((transaction) => ({
      id: transaction.id,
      label: transaction.description,
      amount: `${transaction.type === "pengeluaran" ? "-" : "+"}${formatRupiah(transaction.amount)}`,
      negative: transaction.type === "pengeluaran",
    }));

  const financeBudget: FinanceBudget = {
    title: "Finance budget",
    amount: formatRupiah(netThisMonth),
    change: changeText,
    changeLabel: "this month",
    percent:
      incomeThisMonth > 0
        ? Math.min(100, Math.round((expenseThisMonth / incomeThisMonth) * 100))
        : 0,
    transactions: recentTransactions,
  };

  const eventDates = new Set<string>();
  for (const task of tasks) {
    const date = parseLocalDate(task.deadline);
    if (date && task.status !== "done") {
      eventDates.add(format(date, "yyyy-MM-dd"));
    }
  }
  for (const project of activeProjects) {
    const date = parseLocalDate(project.deadline);
    if (date) {
      eventDates.add(format(date, "yyyy-MM-dd"));
    }
  }

  const categoryTotals = new Map<string, number>();
  for (const transaction of transactions) {
    if (transaction.type !== "pengeluaran" || !transaction.date.startsWith(currentMonth)) continue;
    categoryTotals.set(
      transaction.category,
      (categoryTotals.get(transaction.category) ?? 0) + transaction.amount,
    );
  }
  const topCategories = [...categoryTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label, amount]) => ({ label, amount: formatRupiah(amount) }));
  const overBudget = expenseThisMonth > incomeThisMonth;

  const budget: BudgetSummary = {
    spent: formatRupiah(expenseThisMonth),
    total: formatRupiah(incomeThisMonth),
    percent:
      incomeThisMonth > 0
        ? Math.min(100, Math.round((expenseThisMonth / incomeThisMonth) * 100))
        : 0,
    status: overBudget ? "Over Budget" : "On Track",
    categories: [
      ...topCategories,
      { label: "Remaining", amount: formatRupiah(incomeThisMonth - expenseThisMonth) },
    ],
  };

  return {
    summary: {
      activeProjects: {
        count: metrics?.activeProjects ?? 0,
        label: "Ongoing",
        subtitle: `${upcomingMilestones} upcoming milestones`,
        percent: Math.min(100, Math.max(0, averageProgress)),
      },
      todayTasks: {
        done: doneTasks,
        total: tasks.length,
        label: "Completed",
        urgentText: `${urgentTasks} pending urgent`,
        percent: tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0,
      },
      financialHealth: {
        value: formatRupiah(netThisMonth),
        change: changeText,
        changeLabel: "this month",
        income: formatRupiah(incomeThisMonth),
        expenses: formatRupiah(expenseThisMonth),
        sparkline: cashflowData.map((point) => point.income - point.expense),
      },
    },
    projects,
    cashflow,
    financeBudget,
    // Open tasks without a deadline (e.g. quick-add) stay at the top of the dashboard list.
    todos: [...tasks]
      .sort((a, b) => {
        const aDone = a.status === "done" ? 1 : 0;
        const bDone = b.status === "done" ? 1 : 0;
        if (aDone !== bDone) return aDone - bDone;
        if (aDone === 0 && (a.deadline === null) !== (b.deadline === null)) {
          return a.deadline === null ? -1 : 1;
        }
        return 0;
      })
      .map(toTodoDisplay),
    calendarEventDates: [...eventDates].sort(),
    budget,
  };
}
