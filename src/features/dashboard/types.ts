export interface ProjectWithStats {
  id: string;
  name: string;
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
