import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import type { ProjectWithStats } from "@/features/dashboard/types";

export function useProjectsSummary(): ProjectWithStats[] {
  return useDashboardStore((state) => state.projectsSummary);
}
