import { create } from "zustand";
import {
  getCashflowData,
  getMetrics,
  getProjectsSummary,
  getTasks,
  getTransactions,
} from "@/api/db";
import type {
  CashflowPoint,
  DashboardMetrics,
  ProjectWithStats,
  TaskWithProject,
  TransactionWithProject,
} from "@/features/dashboard/types";

interface DashboardState {
  metrics: DashboardMetrics | null;
  projectsSummary: ProjectWithStats[];
  cashflowData: CashflowPoint[];
  tasks: TaskWithProject[];
  transactions: TransactionWithProject[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  reset: () => void;
}

const initialState = {
  metrics: null,
  projectsSummary: [],
  cashflowData: [],
  tasks: [],
  transactions: [],
  loading: false,
  error: null,
};

export const useDashboardStore = create<DashboardState>((set) => ({
  ...initialState,
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const [metrics, projectsSummary, cashflowData, tasks, transactions] = await Promise.all([
        getMetrics(),
        getProjectsSummary(),
        getCashflowData(),
        getTasks(),
        getTransactions(),
      ]);
      set({
        metrics: { ...metrics, cashflowData },
        projectsSummary,
        cashflowData,
        tasks,
        transactions,
        loading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load dashboard data",
        loading: false,
      });
    }
  },
  reset: () => set(initialState),
}));
