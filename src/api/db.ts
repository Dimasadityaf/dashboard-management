import { getDb } from "../db/connection";
import { projectQueries } from "../db/queries/projects";
import { taskQueries } from "../db/queries/tasks";
import { transactionQueries } from "../db/queries/transactions";
import type {
  CashflowPoint,
  DashboardMetrics,
  ProjectInput,
  ProjectWithStats,
  TaskInput,
  TaskPriority,
  TaskStatus,
  TaskWithProject,
  TransactionInput,
  TransactionWithProject,
} from "../features/dashboard/types";
import { getMonthLabel } from "../shared/utils/dateHelpers";
import * as webDb from "./webDb";

interface RawProjectSummary {
  id: string;
  name: string;
  description: string | null;
  start_date: string;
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

interface RawTaskRow {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  project_id: string | null;
  project_name: string | null;
}

interface RawTransactionRow {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionWithProject["type"];
  category: string;
  notes: string | null;
  project_id: string | null;
  project_name: string | null;
}

function newId(): string {
  return crypto.randomUUID();
}

// Tauri injects __TAURI_INTERNALS__ into the webview; a plain browser does not have it.
export function isWebMode(): boolean {
  return typeof window !== "undefined" && !("__TAURI_INTERNALS__" in window);
}

export async function getMetrics(): Promise<Omit<DashboardMetrics, "cashflowData">> {
  if (isWebMode()) return webDb.getMetrics();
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
  if (isWebMode()) return webDb.getProjectsSummary();
  const db = await getDb();
  const rows = await db.select<RawProjectSummary[]>(projectQueries.getProjectsSummary);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    startDate: row.start_date,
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
  if (isWebMode()) return webDb.getCashflowData();
  const db = await getDb();
  const rows = await db.select<RawCashflowRow[]>(transactionQueries.getCashflowData);
  return rows.map((row) => ({
    month: row.month,
    label: getMonthLabel(row.month),
    income: row.income,
    expense: row.expense,
  }));
}

export async function getTasks(): Promise<TaskWithProject[]> {
  if (isWebMode()) return webDb.getTasks();
  const db = await getDb();
  const rows = await db.select<RawTaskRow[]>(taskQueries.getAll);
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    deadline: row.deadline,
    projectId: row.project_id,
    projectName: row.project_name,
  }));
}

export async function getTransactions(): Promise<TransactionWithProject[]> {
  if (isWebMode()) return webDb.getTransactions();
  const db = await getDb();
  const rows = await db.select<RawTransactionRow[]>(transactionQueries.getAll);
  return rows.map((row) => ({
    id: row.id,
    date: row.date,
    description: row.description,
    amount: row.amount,
    type: row.type,
    category: row.category,
    notes: row.notes,
    projectId: row.project_id,
    projectName: row.project_name,
  }));
}

export async function createProject(input: ProjectInput): Promise<void> {
  if (isWebMode()) return webDb.createProject(input);
  const db = await getDb();
  await db.execute(projectQueries.insert, [
    newId(),
    input.name,
    input.description || null,
    input.startDate,
    input.deadline,
    input.status,
    input.totalBudget,
    input.color,
  ]);
}

export async function updateProject(id: string, input: ProjectInput): Promise<void> {
  if (isWebMode()) return webDb.updateProject(id, input);
  const db = await getDb();
  await db.execute(projectQueries.update, [
    input.name,
    input.description || null,
    input.startDate,
    input.deadline,
    input.status,
    input.totalBudget,
    input.color,
    id,
  ]);
}

export async function deleteProject(id: string): Promise<void> {
  if (isWebMode()) return webDb.deleteProject(id);
  const db = await getDb();
  await db.execute(projectQueries.deleteTasks, [id]);
  await db.execute(projectQueries.deleteTransactions, [id]);
  await db.execute(projectQueries.delete, [id]);
}

export async function createTask(input: TaskInput): Promise<void> {
  if (isWebMode()) return webDb.createTask(input);
  const db = await getDb();
  await db.execute(taskQueries.insert, [
    newId(),
    input.title,
    input.description || null,
    input.status,
    input.priority,
    input.deadline,
    input.projectId,
  ]);
}

export async function updateTask(id: string, input: TaskInput): Promise<void> {
  if (isWebMode()) return webDb.updateTask(id, input);
  const db = await getDb();
  await db.execute(taskQueries.update, [
    input.title,
    input.description || null,
    input.status,
    input.priority,
    input.deadline,
    input.projectId,
    id,
  ]);
}

export async function deleteTask(id: string): Promise<void> {
  if (isWebMode()) return webDb.deleteTask(id);
  const db = await getDb();
  await db.execute(taskQueries.delete, [id]);
}

export async function createTransaction(input: TransactionInput): Promise<void> {
  if (isWebMode()) return webDb.createTransaction(input);
  const db = await getDb();
  await db.execute(transactionQueries.insert, [
    newId(),
    input.date,
    input.description,
    input.amount,
    input.type,
    input.category,
    input.notes || null,
    input.projectId,
  ]);
}

export async function updateTransaction(id: string, input: TransactionInput): Promise<void> {
  if (isWebMode()) return webDb.updateTransaction(id, input);
  const db = await getDb();
  await db.execute(transactionQueries.update, [
    input.date,
    input.description,
    input.amount,
    input.type,
    input.category,
    input.notes || null,
    input.projectId,
    id,
  ]);
}

export async function deleteTransaction(id: string): Promise<void> {
  if (isWebMode()) return webDb.deleteTransaction(id);
  const db = await getDb();
  await db.execute(transactionQueries.delete, [id]);
}
