export interface ProjectWithStats {
  id: string;
  name: string;
  description: string;
  startDate: string;
  deadline: string;
  status: "aktif" | "selesai" | "dihentikan";
  totalBudget: number;
  color: string;
  progress: number; // 0-100
  budgetUsed: number; // sum of linked transactions (pengeluaran)
  taskTotal: number;
  taskDone: number;
}

export interface CashflowPoint {
  month: string; // "2024-11", "2024-12", ...
  label: string; // "Nov 26"
  income: number;
  expense: number;
}

export interface DashboardMetrics {
  activeProjects: number;
  openTasks: number;
  expenseThisMonth: number;
  incomeThisMonth: number;
  cashflowData: CashflowPoint[];
}

export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskPriority = "tinggi" | "sedang" | "rendah";

export interface TaskWithProject {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  projectId: string | null;
  projectName: string | null;
}

export interface TransactionWithProject {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: "pemasukan" | "pengeluaran";
  category: string;
  notes: string | null;
  projectId: string | null;
  projectName: string | null;
}

export interface ProjectInput {
  name: string;
  description: string;
  startDate: string;
  deadline: string;
  status: ProjectWithStats["status"];
  totalBudget: number;
  color: string;
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  projectId: string | null;
}

export interface TransactionInput {
  date: string;
  description: string;
  amount: number;
  type: TransactionWithProject["type"];
  category: string;
  notes: string;
  projectId: string | null;
}
