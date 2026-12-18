import { getDb } from "../db/connection";
import { projectQueries } from "../db/queries/projects";
import { transactionQueries } from "../db/queries/transactions";
import type {
  CashflowPoint,
  DashboardMetrics,
  ProjectWithStats,
} from "../features/dashboard/types";
import { getMonthLabel } from "../shared/utils/dateHelpers";

interface RawProjectSummary {
  id: string;
  name: string;
  deadline: string;
  status: ProjectWithStats["status"];
  total_budget: number;
  color: string;
  progress: number;
  budget_used: number;
  task_total: number;
  task_done: number;
}

interface RawCashflowRow {
  month: string;
  income: number;
  expense: number;
}

export async function getMetrics(): Promise<Omit<DashboardMetrics, "cashflowData">> {
  const db = await getDb();
  const rows = await db.select<Omit<DashboardMetrics, "cashflowData">[]>(projectQueries.getMetrics);
  return {
    activeProjects: rows[0]?.activeProjects ?? 0,
    openTasks: rows[0]?.openTasks ?? 0,
    expenseThisMonth: rows[0]?.expenseThisMonth ?? 0,
    incomeThisMonth: rows[0]?.incomeThisMonth ?? 0,
  };
}

export async function getProjectsSummary(): Promise<ProjectWithStats[]> {
  const db = await getDb();
  const rows = await db.select<RawProjectSummary[]>(projectQueries.getProjectsSummary);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    deadline: row.deadline,
    status: row.status,
    totalBudget: row.total_budget,
    color: row.color,
    progress: row.progress,
    budgetUsed: row.budget_used,
    taskTotal: row.task_total,
    taskDone: row.task_done,
  }));
}

export async function getCashflowData(): Promise<CashflowPoint[]> {
  const db = await getDb();
  const rows = await db.select<RawCashflowRow[]>(transactionQueries.getCashflowData);
  return rows.map((row) => ({
    month: row.month,
    label: getMonthLabel(row.month),
    income: row.income,
    expense: row.expense,
  }));
}
