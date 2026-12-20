import { AlertCircle } from "lucide-react";
import { MetricCard } from "@/features/dashboard/components/MetricCard";
import { ProgressRing } from "@/features/dashboard/components/ProgressRing";
import type { SummaryData } from "@/features/dashboard/dashboardMetrics";

function Sparkline({ points }: { points: number[] }) {
  const width = 136;
  const height = 44;
  const padding = 4;
  const safePoints = points.length >= 2 ? points : [0, 0];
  const min = Math.min(...safePoints);
  const max = Math.max(...safePoints);
  const range = max - min || 1;
  const coords = safePoints.map((point, index) => {
    const x = (index / (safePoints.length - 1)) * width;
    const y = height - padding - ((point - min) / range) * (height - padding * 2);
    return [x, y] as const;
  });
  const line = coords.map(([x, y]) => `${x},${y}`).join(" ");
  const last = coords[coords.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-11 w-[136px] shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="sparklineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff4f2a" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ff4f2a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${line} ${width},${height}`} fill="url(#sparklineFill)" />
      <polyline
        points={line}
        fill="none"
        stroke="#ff5a2a"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r="2.5" fill="#ff5a2a" />
    </svg>
  );
}

export function SummaryMetrics({ data }: { data: SummaryData }) {
  const { activeProjects, todayTasks, financialHealth } = data;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MetricCard title="Active Projects">
        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-fg-primary">
                {activeProjects.count}
              </span>
              <span className="text-sm font-medium text-fg-secondary">{activeProjects.label}</span>
            </p>
            <p className="mt-2.5 text-[11px] text-fg-secondary">{activeProjects.subtitle}</p>
          </div>
          <ProgressRing value={activeProjects.percent} size={86} strokeWidth={8} />
        </div>
      </MetricCard>

      <MetricCard title="Today's Tasks">
        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <p className="flex items-baseline gap-1">
              <span className="text-3xl font-bold tracking-tight text-fg-primary">
                {todayTasks.done}
              </span>
              <span className="text-lg font-medium text-fg-secondary">/ {todayTasks.total}</span>
              <span className="ml-1.5 text-sm text-fg-secondary">{todayTasks.label}</span>
            </p>
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-accent-primary/15 px-2 py-1 text-[10px] font-medium text-accent-primary">
              <AlertCircle size={12} aria-hidden="true" />
              {todayTasks.urgentText}
            </span>
          </div>
          <ProgressRing value={todayTasks.percent} size={86} strokeWidth={8} />
        </div>
      </MetricCard>

      <MetricCard title="Financial Health">
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[26px] font-bold leading-tight tracking-tight text-fg-primary">
              {financialHealth.value}
            </p>
            <p className="mt-1.5 text-[11px] text-accent-primary">
              {financialHealth.change}{" "}
              <span className="text-fg-secondary">{financialHealth.changeLabel}</span>
            </p>
          </div>
          <Sparkline points={financialHealth.sparkline} />
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-border-default pt-2.5 text-[10px] text-fg-secondary">
          <span>
            Income: <span className="font-medium text-fg-primary">{financialHealth.income}</span>
          </span>
          <span className="h-3 w-px bg-border-default" aria-hidden="true" />
          <span>
            Expenses:{" "}
            <span className="font-medium text-fg-primary">{financialHealth.expenses}</span>
          </span>
        </div>
      </MetricCard>
    </div>
  );
}
