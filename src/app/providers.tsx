import { type ReactNode, useEffect } from "react";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    useDashboardStore.getState().fetchAll();
  }, []);

  return <>{children}</>;
}
