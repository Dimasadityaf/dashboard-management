import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BalanceData, ChartPoint } from "@/features/dashboard/dashboardMetrics";
import { formatCompact, formatRupiah } from "@/shared/utils/formatRupiah";

const INCOME_COLOR = "rgb(var(--accent-primary))";
const EXPENSE_COLOR = "rgb(var(--border-strong))";

function LegendDot({ color }: { color: string }) {
  return (
    <span
      className="h-2 w-2 shrink-0 rounded-full"
      style={{ backgroundColor: color }}
      aria-hidden="true"
    />
  );
}

interface CashflowTooltipProps {
  active?: boolean;
  payload?: { payload?: ChartPoint }[];
}

function CashflowTooltip({ active, payload }: CashflowTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="space-y-1 rounded-2xl bg-bg-surface px-4 py-3 text-[13px] shadow-lg">
      <p className="font-semibold">{point.month}</p>
      <p className="flex items-center gap-2">
        <LegendDot color={INCOME_COLOR} />
        Masuk {formatRupiah(point.income)}
      </p>
      <p className="flex items-center gap-2">
        <LegendDot color={EXPENSE_COLOR} />
        Keluar {formatRupiah(point.expense)}
      </p>
    </div>
  );
}

interface MonthTickProps {
  x?: number;
  y?: number;
  payload?: { value: string; index: number };
  lastIndex: number;
}

function MonthTick({ x = 0, y = 0, payload, lastIndex }: MonthTickProps) {
  if (!payload) return null;
  const isCurrent = payload.index === lastIndex;
  return (
    <g transform={`translate(${x} ${y})`}>
      {isCurrent && (
        <rect x={-20} y={0} width={40} height={24} rx={12} className="fill-accent-primary" />
      )}
      <text
        y={12}
        dy="0.36em"
        textAnchor="middle"
        className={`text-[13px] ${isCurrent ? "fill-white font-semibold" : "fill-fg-primary"}`}
      >
        {payload.value}
      </text>
    </g>
  );
}

interface LastDotProps {
  cx?: number;
  cy?: number;
  index?: number;
  lastIndex: number;
  color: string;
  label?: string;
}

/** Titik bulan berjalan; garis pemasukan juga membawa label nilainya. */
function LastDot({ cx = 0, cy = 0, index, lastIndex, color, label }: LastDotProps) {
  if (index !== lastIndex) return null;
  const labelY = Math.max(0, cy - 36);
  return (
    <g>
      <circle cx={cx} cy={cy} r={5} fill={color} stroke="white" strokeWidth={2} />
      {label && (
        <g transform={`translate(${cx - 24} ${labelY})`}>
          <rect width={48} height={24} rx={8} fill={color} />
          <text
            x={24}
            y={12}
            dy="0.36em"
            textAnchor="middle"
            className="fill-white text-xs font-semibold"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

/** Dua garis bantu di atas nol pada angka bulat (1, 2, atau 5 kali pangkat sepuluh). */
export function gridTicks(max: number): number[] {
  if (max <= 0) return [0];
  const half = max / 2;
  const power = 10 ** Math.floor(Math.log10(half));
  const step = ([5, 2, 1].find((factor) => factor * power <= half) ?? 1) * power;
  return [0, step, step * 2];
}

interface CashflowChartProps {
  cashflow: ChartPoint[];
  balance: BalanceData;
}

export function CashflowChart({ cashflow, balance }: CashflowChartProps) {
  const lastIndex = cashflow.length - 1;
  const max = Math.max(0, ...cashflow.flatMap((point) => [point.income, point.expense]));
  const ticks = gridTicks(max);
  const lastIncome = cashflow[lastIndex]?.income ?? 0;

  return (
    <section
      aria-labelledby="cashflow-heading"
      className="flex min-w-0 flex-col rounded-card bg-white/30 pb-4 pt-[22px] shadow-[inset_0_0_0_1.5px_white]"
    >
      <div className="flex items-start justify-between gap-3 px-6">
        <div className="pt-0.5">
          <h2 id="cashflow-heading" className="text-lg font-semibold leading-[25px]">
            Arus kas
          </h2>
          <div className="mt-[5px] flex gap-4 text-[13px] leading-[18px]">
            <span className="flex items-center gap-2">
              <LegendDot color={INCOME_COLOR} />
              Masuk
            </span>
            <span className="flex items-center gap-2">
              <LegendDot color={EXPENSE_COLOR} />
              Keluar
            </span>
          </div>
        </div>
        <p className="text-right">
          <span className="block text-base font-semibold leading-[22px]">{balance.amount}</span>
          <span className="block text-[13px] leading-[18px] text-fg-secondary">
            Sisa uang {balance.month}
          </span>
        </p>
      </div>

      {max === 0 ? (
        <p className="my-auto text-center text-sm text-fg-secondary">Belum ada data arus kas.</p>
      ) : (
        <>
          <div className="-mt-2.5 min-h-[166px] flex-1" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cashflow} margin={{ top: 29, right: 24, left: 24, bottom: 0 }}>
                <CartesianGrid
                  vertical={false}
                  horizontalValues={ticks}
                  stroke="rgb(var(--fg-primary) / 0.12)"
                />
                <XAxis
                  dataKey="month"
                  height={32}
                  interval={0}
                  tickLine={false}
                  axisLine={false}
                  tickSize={0}
                  tickMargin={8}
                  padding={{ left: 18, right: 18 }}
                  tick={<MonthTick lastIndex={lastIndex} />}
                />
                <YAxis hide domain={[0, max || 1]} ticks={ticks} />
                <Tooltip
                  content={<CashflowTooltip />}
                  cursor={{ stroke: "rgb(var(--border-strong))" }}
                />
                <Line
                  type="bumpX"
                  dataKey="expense"
                  stroke={EXPENSE_COLOR}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  isAnimationActive={false}
                  dot={({ key, ...props }) => (
                    <LastDot key={key} {...props} lastIndex={lastIndex} color={EXPENSE_COLOR} />
                  )}
                  activeDot={{ r: 4, fill: EXPENSE_COLOR, stroke: "white" }}
                />
                <Line
                  type="bumpX"
                  dataKey="income"
                  stroke={INCOME_COLOR}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  isAnimationActive={false}
                  dot={({ key, ...props }) => (
                    <LastDot
                      key={key}
                      {...props}
                      lastIndex={lastIndex}
                      color={INCOME_COLOR}
                      label={formatCompact(lastIncome)}
                    />
                  )}
                  activeDot={{ r: 4, fill: INCOME_COLOR, stroke: "white" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <ul className="sr-only">
            {cashflow.map((point) => (
              <li key={point.month}>
                {point.month}: masuk {formatRupiah(point.income)}, keluar{" "}
                {formatRupiah(point.expense)}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
