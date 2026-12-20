import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartPoint, FinanceBudget } from "@/features/dashboard/dashboardMetrics";
import { Card } from "@/shared/components/Card";
import { formatRupiah } from "@/shared/utils/formatRupiah";

interface CashflowTooltipProps {
  active?: boolean;
  payload?: { payload?: ChartPoint }[];
}

function CashflowTooltip({ active, payload }: CashflowTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-lg border border-border-default bg-bg-elevated px-3 py-2 text-xs shadow-lg">
      <p className="mb-1.5 font-semibold text-fg-primary">{point.month}</p>
      <p className="flex items-center justify-between gap-6 text-fg-secondary">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent-primary" aria-hidden="true" />
          Income
        </span>
        <span className="font-medium text-fg-primary">{formatRupiah(point.income)}</span>
      </p>
      <p className="mt-1 flex items-center justify-between gap-6 text-fg-secondary">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#b83a1d]" aria-hidden="true" />
          Expenses
        </span>
        <span className="font-medium text-fg-primary">{formatRupiah(point.expense)}</span>
      </p>
    </div>
  );
}

const compactNumber = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function CashflowChart({
  cashflow,
  financeBudget,
}: {
  cashflow: ChartPoint[];
  financeBudget: FinanceBudget;
}) {
  const hasData = cashflow.length > 0;

  return (
    <Card variant="default" padding="none" className="h-full p-5">
      <h2 className="text-base font-semibold text-fg-primary">Cashflow &amp; Budgeting</h2>

      <div className="mt-3 grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:items-start">
        <div>
          <p className="text-[11px] text-fg-secondary">Income to Expenses</p>
          {hasData ? (
            <div className="mt-1 h-[205px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashflow} margin={{ top: 10, right: 6, left: -4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cashflowIncomeFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#ff4f2a" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#ff4f2a" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="cashflowExpenseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#b83a1d" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#b83a1d" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border-default)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--fg-secondary)", fontSize: 10 }}
                  />
                  <YAxis
                    width={52}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--fg-secondary)", fontSize: 10 }}
                    tickFormatter={(value: number) => compactNumber.format(value)}
                  />
                  <Tooltip
                    content={<CashflowTooltip />}
                    cursor={{ stroke: "var(--border-default)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expenses"
                    stroke="#b83a1d"
                    strokeWidth={1.5}
                    fill="url(#cashflowExpenseFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#ff5a2a"
                    strokeWidth={2.5}
                    fill="url(#cashflowIncomeFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-xs text-fg-secondary">No cashflow data yet.</p>
          )}
        </div>

        <div className="flex h-full flex-col">
          <p className="text-[11px] text-fg-secondary">{financeBudget.title}</p>
          <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="text-lg font-bold tracking-tight text-fg-primary">
              {financeBudget.amount}
            </span>
            <span className="text-[11px] text-accent-primary">
              {financeBudget.change}{" "}
              <span className="text-fg-secondary">{financeBudget.changeLabel}</span>
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-elevated">
            <div
              className="h-full rounded-full bg-accent-primary"
              style={{ width: `${financeBudget.percent}%` }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-fg-primary">Recent Transactions</h3>
            <span className="text-[11px] font-medium text-accent-primary">
              View all on Finances
            </span>
          </div>

          {financeBudget.transactions.length === 0 ? (
            <p className="mt-3 text-xs text-fg-secondary">No transactions yet.</p>
          ) : (
            <ul className="mt-2.5 space-y-2.5">
              {financeBudget.transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="truncate text-fg-secondary">{transaction.label}</span>
                  <span
                    className={`shrink-0 font-semibold ${
                      transaction.negative ? "text-accent-primary" : "text-fg-primary"
                    }`}
                  >
                    {transaction.amount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Card>
  );
}
