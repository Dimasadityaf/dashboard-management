import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import type { DashboardMetrics } from "@/features/dashboard/types";

export function useDashboardMetrics(): DashboardMetrics | null {
  return useDashboardStore((state) => state.metrics);
}

export function useCashflowData() {
  return useDashboardStore((state) => state.cashflowData);
}

export function useDashboardLoading() {
  return useDashboardStore((state) => state.loading);
}

export function useDashboardError() {
  return useDashboardStore((state) => state.error);
}
