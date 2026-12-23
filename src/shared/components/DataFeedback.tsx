import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";

export function DataFeedback({ hasData }: { hasData: boolean }) {
  const loading = useDashboardStore((state) => state.loading);
  const error = useDashboardStore((state) => state.error);

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-bg-surface px-5 py-3 font-medium text-sm text-status-danger"
      >
        Data gagal dimuat: {error}
      </div>
    );
  }

  if (loading && !hasData) {
    return (
      <p role="status" className="rounded-2xl bg-bg-surface px-5 py-3 text-sm text-fg-secondary">
        Memuat data...
      </p>
    );
  }

  return null;
}
