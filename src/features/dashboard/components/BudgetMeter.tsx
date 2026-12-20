import type { BudgetSummary } from "@/features/dashboard/dashboardMetrics";
import { Card } from "@/shared/components/Card";
import { ProgressRing } from "./ProgressRing";

export function BudgetMeter({ budget }: { budget: BudgetSummary }) {
  return (
    <Card variant="default" padding="none" className="flex h-full flex-col p-4">
      <h2 className="text-sm font-semibold text-fg-primary">Financial Budget Meter</h2>

      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] text-fg-secondary">Monthly Expenses:</p>
          <p className="mt-1 text-sm font-semibold text-fg-primary">
            {budget.spent} <span className="font-normal text-fg-secondary">/ {budget.total}</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-elevated">
            <div
              className="h-full rounded-full bg-accent-primary"
              style={{ width: `${budget.percent}%` }}
            />
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-accent-primary/15 px-2 py-1 text-[10px] font-medium text-accent-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-primary" aria-hidden="true" />
            {budget.status}
          </span>
        </div>
        <ProgressRing value={budget.percent} size={58} strokeWidth={6} />
      </div>

      <ul className="mt-auto space-y-2 border-t border-border-default pt-3">
        {budget.categories.map((category) => (
          <li key={category.label} className="flex items-center justify-between gap-2 text-[11px]">
            <span className="truncate text-fg-secondary">{category.label}</span>
            <span className="shrink-0 font-medium text-fg-primary">{category.amount}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
