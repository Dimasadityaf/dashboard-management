import type { ReactNode } from "react";
import { Card } from "@/shared/components/Card";

export interface MetricCardProps {
  title: string;
  children: ReactNode;
}

export function MetricCard({ title, children }: MetricCardProps) {
  return (
    <Card
      variant="default"
      padding="none"
      className="relative h-full overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(120% 95% at 90% 0%, rgba(255, 79, 42, 0.14) 0%, rgba(255, 79, 42, 0) 55%)",
      }}
    >
      <div className="relative p-5">
        <h3 className="text-sm font-semibold text-fg-primary">{title}</h3>
        {children}
      </div>
    </Card>
  );
}
