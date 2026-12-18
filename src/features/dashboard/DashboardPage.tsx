import { Folder, ListTodo, TrendingDown, TrendingUp } from "lucide-react";
import { CashflowChart } from "@/features/dashboard/components/CashflowChart";
import { MetricCard } from "@/features/dashboard/components/MetricCard";
import { ProjectCardList } from "@/features/dashboard/components/ProjectCardList";
import {
  useCashflowData,
  useDashboardError,
  useDashboardMetrics,
} from "@/features/dashboard/hooks/useDashboardMetrics";
import { formatRupiah } from "@/shared/utils/formatRupiah";

export default function DashboardPage() {
  const metrics = useDashboardMetrics();
  const cashflowData = useCashflowData();
  const error = useDashboardError();

  return (
    <div className="space-y-6 p-8">
      <header>
        <h1 className="text-2xl font-semibold text-fg-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-fg-secondary">Ringkasan proyek dan keuangan Anda</p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-status-danger/30 bg-status-danger/10 px-4 py-3 text-sm text-status-danger"
        >
          Gagal memuat data: {error}
        </div>
      )}

      <section aria-label="Metrik utama" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard
          title="Total Proyek Aktif"
          value={metrics?.activeProjects ?? 0}
          icon={<Folder size={20} aria-hidden="true" />}
          color="neutral"
        />
        <MetricCard
          title="Total Tugas Terbuka"
          value={metrics?.openTasks ?? 0}
          icon={<ListTodo size={20} aria-hidden="true" />}
          color="task"
        />
        <MetricCard
          title="Pengeluaran Bulan Ini"
          value={formatRupiah(metrics?.expenseThisMonth ?? 0)}
          icon={<TrendingDown size={20} aria-hidden="true" />}
          color="expense"
        />
        <MetricCard
          title="Pemasukan Bulan Ini"
          value={formatRupiah(metrics?.incomeThisMonth ?? 0)}
          icon={<TrendingUp size={20} aria-hidden="true" />}
          color="income"
        />
      </section>

      <ProjectCardList />

      <CashflowChart data={cashflowData} />
    </div>
  );
}
