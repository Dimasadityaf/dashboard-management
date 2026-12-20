import { format } from "date-fns";
import { CashflowChart } from "@/features/dashboard/components/CashflowChart";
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
        <h1 className="text-2xl font-bold tracking-tight text-fg-primary">Analytics</h1>
        <p className="mt-1 text-xs text-fg-secondary">
          Cashflow, spending categories, and project progress at a glance.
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
          <p className="text-[11px] text-fg-secondary">Income (6 months)</p>
          <p className="mt-1 text-xl font-bold text-fg-primary">{formatRupiah(totalIncome)}</p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[11px] text-fg-secondary">Expenses (6 months)</p>
          <p className="mt-1 text-xl font-bold text-fg-primary">{formatRupiah(totalExpense)}</p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[11px] text-fg-secondary">Net (6 months)</p>
          <p className="mt-1 text-xl font-bold text-accent-primary">
            {formatRupiah(totalIncome - totalExpense)}
          </p>
        </Card>
        <Card variant="default" padding="none" className="p-4">
          <p className="text-[11px] text-fg-secondary">Task completion</p>
          <p className="mt-1 text-xl font-bold text-fg-primary">
            {completion}%{" "}
            <span className="text-xs font-normal text-fg-secondary">
              ({doneTasks}/{tasks.length})
            </span>
          </p>
        </Card>
      </section>

      <CashflowChart cashflow={view.cashflow} financeBudget={view.financeBudget} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-base font-semibold text-fg-primary">Expenses by Category</h2>
          <p className="mt-1 text-[11px] text-fg-secondary">Current month</p>
          {expenseByCategory.length === 0 ? (
            <p className="py-8 text-center text-xs text-fg-secondary">
              No expenses recorded this month.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {expenseByCategory.map(([label, amount]) => (
                <li key={label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-fg-secondary">{label}</span>
                    <span className="font-medium text-fg-primary">{formatRupiah(amount)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-bg-elevated">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#ff8a4c] to-accent-primary"
                      style={{ width: `${Math.round((amount / maxCategory) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-base font-semibold text-fg-primary">Project Progress</h2>
          <p className="mt-1 text-[11px] text-fg-secondary">All projects</p>
          {projectsSummary.length === 0 ? (
            <p className="py-8 text-center text-xs text-fg-secondary">No projects yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {projectsSummary.map((project) => {
                const progress = Math.min(100, Math.max(0, project.progress));
                return (
                  <li key={project.id}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="truncate text-fg-secondary">{project.name}</span>
                      <span className="font-medium text-fg-primary">{progress}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-bg-elevated">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: project.color || "var(--accent-primary)",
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
