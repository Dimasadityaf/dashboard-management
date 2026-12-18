import { create } from "zustand";
import { getCashflowData, getMetrics, getProjectsSummary } from "@/api/db";
import type { CashflowPoint, DashboardMetrics, ProjectWithStats } from "@/features/dashboard/types";

interface DashboardState {
  metrics: DashboardMetrics | null;
  projectsSummary: ProjectWithStats[];
  cashflowData: CashflowPoint[];
  loading: boolean;
  error: string | null;
  fetchAll: () => Promise<void>;
  reset: () => void;
}

const initialState = {
  metrics: null,
  projectsSummary: [],
  cashflowData: [],
  loading: false,
  error: null,
};

export const useDashboardStore = create<DashboardState>((set) => ({
  ...initialState,
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const [metrics, projectsSummary, cashflowData] = await Promise.all([
        getMetrics(),
        getProjectsSummary(),
        getCashflowData(),
      ]);
      set({
        metrics: { ...metrics, cashflowData },
        projectsSummary,
        cashflowData,
        loading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Gagal memuat data dashboard",
        loading: false,
      });
    }
  },
  reset: () => set(initialState),
}));
