import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";

export function DataFeedback({ hasData }: { hasData: boolean }) {
  const loading = useDashboardStore((state) => state.loading);
  const error = useDashboardStore((state) => state.error);

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-status-danger/30 bg-status-danger/10 px-4 py-3 text-sm text-status-danger"
      >
        Failed to load data: {error}
      </div>
    );
  }

  if (loading && !hasData) {
    return (
      <p
        role="status"
        className="rounded-lg border border-border-default bg-bg-surface px-4 py-3 text-sm text-fg-secondary"
      >
        Loading data...
      </p>
    );
  }

  return null;
}
