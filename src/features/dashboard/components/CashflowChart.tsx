import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CashflowPoint } from "@/features/dashboard/types";
import { Card, CardHeader, CardTitle } from "@/shared/components/Card";
import { formatRupiah } from "@/shared/utils/formatRupiah";

interface CashflowChartProps {
  data: CashflowPoint[];
}

type SeriesKey = "income" | "expense";

const SERIES: { key: SeriesKey; label: string; color: string }[] = [
  { key: "income", label: "Pemasukan", color: "var(--status-info)" },
  { key: "expense", label: "Pengeluaran", color: "var(--status-danger)" },
];

const compactNumber = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

interface CashflowTooltipProps {
  active?: boolean;
  payload?: { payload?: CashflowPoint }[];
}

function CashflowTooltip({ active, payload }: CashflowTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-lg border border-border-default bg-bg-elevated px-3 py-2 text-xs shadow-lg">
      <p className="mb-1.5 font-semibold text-fg-primary">{point.label}</p>
      <p className="flex items-center justify-between gap-6 text-fg-secondary">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-status-info" aria-hidden="true" />
          Pemasukan
        </span>
        <span className="font-medium text-fg-primary">{formatRupiah(point.income)}</span>
      </p>
      <p className="mt-1 flex items-center justify-between gap-6 text-fg-secondary">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-status-danger" aria-hidden="true" />
          Pengeluaran
        </span>
        <span className="font-medium text-fg-primary">{formatRupiah(point.expense)}</span>
      </p>
    </div>
  );
}

export function CashflowChart({ data }: CashflowChartProps) {
  const [visible, setVisible] = useState<Record<SeriesKey, boolean>>({
    income: true,
    expense: true,
  });

  const toggleSeries = (key: SeriesKey) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <Card variant="default">
      <CardHeader className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <CardTitle>Arus Kas 6 Bulan</CardTitle>
          <p className="mt-1 text-sm text-fg-secondary">Pemasukan vs pengeluaran per bulan</p>
        </div>
        <div className="flex items-center gap-2">
          {SERIES.map(({ key, label, color }) => {
            const isOn = visible[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleSeries(key)}
                aria-pressed={isOn}
                className={`inline-flex items-center gap-2 rounded-full border border-border-default px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${
                  isOn
                    ? "bg-bg-elevated text-fg-primary"
                    : "text-fg-secondary opacity-60 hover:opacity-100"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                {label}
              </button>
            );
          })}
        </div>
      </CardHeader>

      {data.length === 0 ? (
        <p className="py-12 text-center text-sm text-fg-secondary">Belum ada data arus kas.</p>
      ) : (
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--status-info)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--status-info)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--status-danger)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--status-danger)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-default)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--fg-secondary)", fontSize: 12 }}
              />
              <YAxis
                width={56}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--fg-secondary)", fontSize: 12 }}
                tickFormatter={(value: number) => compactNumber.format(value)}
              />
              <Tooltip content={<CashflowTooltip />} cursor={{ stroke: "var(--border-default)" }} />
              {visible.income && (
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Pemasukan"
                  stroke="var(--status-info)"
                  strokeWidth={2}
                  fill="url(#incomeFill)"
                />
              )}
              {visible.expense && (
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Pengeluaran"
                  stroke="var(--status-danger)"
                  strokeWidth={2}
                  fill="url(#expenseFill)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
