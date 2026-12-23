import { format } from "date-fns";
import { CashflowChart } from "@/features/dashboard/components/CashflowChart";
import { RecentTransactions } from "@/features/dashboard/components/RecentTransactions";
import { buildDashboardView } from "@/features/dashboard/dashboardMetrics";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { Card } from "@/shared/components/Card";
import { DataFeedback } from "@/shared/components/DataFeedback";
import { pageContainerClass } from "@/shared/components/formStyles";
import { formatRupiah } from "@/shared/utils/formatRupiah";

export default function AnalyticsPage() {
  const metrics = useDashboardStore((state) => state.metrics);
  const projectsSummary = useDashboardStore((state) => state.projectsSummary);
  const cashflowData = useDashboardStore((state) => state.cashflowData);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);

  const view = buildDashboardView({
    metrics,
    projectsSummary,
    cashflowData,
    tasks,
    transactions,
  });

  const totalIncome = cashflowData.reduce((sum, point) => sum + point.income, 0);
  const totalExpense = cashflowData.reduce((sum, point) => sum + point.expense, 0);
  const doneTasks = tasks.filter((task) => task.status === "done").length;
  const completion = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;

  const currentMonth = format(new Date(), "yyyy-MM");
  const categoryTotals = new Map<string, number>();
  for (const transaction of transactions) {
    if (transaction.type !== "pengeluaran" || !transaction.date.startsWith(currentMonth)) continue;
    categoryTotals.set(
      transaction.category,
      (categoryTotals.get(transaction.category) ?? 0) + transaction.amount,
    );
  }
  const expenseByCategory = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);
  const maxCategory = expenseByCategory[0]?.[1] ?? 1;

  return (
    <div className={pageContainerClass}>
      <header>
        <h1 className="text-[28px] font-semibold leading-[34px] text-fg-primary">Analitik</h1>
        <p className="text-sm leading-5 text-fg-secondary">
          Arus kas, kategori pengeluaran, dan progres proyek.
        </p>
      </header>

      <DataFeedback
        hasData={
          Boolean(metrics) ||
          projectsSummary.length > 0 ||
          transactions.length > 0 ||
          tasks.length > 0
        }
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[13px] text-fg-secondary">Pemasukan (6 bulan)</p>
          <p className="mt-1 text-xl font-semibold text-fg-primary">{formatRupiah(totalIncome)}</p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[13px] text-fg-secondary">Pengeluaran (6 bulan)</p>
          <p className="mt-1 text-xl font-semibold text-fg-primary">{formatRupiah(totalExpense)}</p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[13px] text-fg-secondary">Sisa (6 bulan)</p>
          <p className="mt-1 text-xl font-semibold text-accent-primary">
            {formatRupiah(totalIncome - totalExpense)}
          </p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[13px] text-fg-secondary">Tugas selesai</p>
          <p className="mt-1 text-xl font-semibold text-fg-primary">
            {completion}%{" "}
            <span className="text-sm font-normal text-fg-secondary">
              ({doneTasks}/{tasks.length})
            </span>
          </p>
        </Card>
      </section>

      <div className="grid min-h-[280px] gap-4 lg:grid-cols-[2fr_1fr]">
        <CashflowChart cashflow={view.cashflow} balance={view.balance} />
        <RecentTransactions transactions={view.transactions} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-lg font-semibold text-fg-primary">Pengeluaran per kategori</h2>
          <p className="mt-1 text-[13px] text-fg-secondary">Bulan ini</p>
          {expenseByCategory.length === 0 ? (
            <p className="py-8 text-center text-sm text-fg-secondary">
              Belum ada pengeluaran bulan ini.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {expenseByCategory.map(([label, amount]) => (
                <li key={label}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-fg-secondary">{label}</span>
                    <span className="font-medium text-fg-primary">{formatRupiah(amount)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-bg-elevated">
                    <div
                      className="h-full rounded-full bg-accent-primary"
                      style={{ width: `${Math.round((amount / maxCategory) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-lg font-semibold text-fg-primary">Progres proyek</h2>
          <p className="mt-1 text-[13px] text-fg-secondary">Semua proyek</p>
          {projectsSummary.length === 0 ? (
            <p className="py-8 text-center text-sm text-fg-secondary">Belum ada proyek.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {projectsSummary.map((project) => {
                const progress = Math.min(100, Math.max(0, project.progress));
                return (
                  <li key={project.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="truncate text-fg-secondary">{project.name}</span>
                      <span className="font-medium text-fg-primary">{progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-bg-elevated">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: project.color || "rgb(var(--accent-primary))",
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
