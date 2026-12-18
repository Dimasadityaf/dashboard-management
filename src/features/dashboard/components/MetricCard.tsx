import type { ReactNode } from "react";
import { Card } from "@/shared/components/Card";

export type MetricCardColor = "income" | "expense" | "neutral" | "task";

export interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: number; label: string };
  color?: MetricCardColor;
}

const colorStyles: Record<MetricCardColor, string> = {
  income: "bg-status-info/15 text-status-info",
  expense: "bg-status-danger/15 text-status-danger",
  neutral: "bg-accent-primary/15 text-accent-primary",
  task: "bg-status-warning/15 text-status-warning",
};

export function MetricCard({ title, value, icon, trend, color = "neutral" }: MetricCardProps) {
  return (
    <Card variant="default">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-fg-secondary">{title}</p>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colorStyles[color]}`}
        >
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-fg-primary">{value}</p>
      {trend && (
        <p
          className={`mt-2 text-xs ${
            trend.value >= 0 ? "text-status-success" : "text-status-danger"
          }`}
        >
          {trend.value >= 0 ? "+" : ""}
          {trend.value}% {trend.label}
        </p>
      )}
    </Card>
  );
}
