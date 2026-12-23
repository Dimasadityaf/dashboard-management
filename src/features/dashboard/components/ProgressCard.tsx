import { Link } from "react-router-dom";
import type { ProgressData } from "@/features/dashboard/dashboardMetrics";
import { pillButtonClass } from "@/shared/components/uiStyles";
import { Rings } from "./Rings";

export function ProgressCard({ data }: { data: ProgressData }) {
  const items = [
    { label: "Tugas", value: data.tasks, dot: "bg-accent-primary" },
    { label: "Anggaran", value: data.budget, dot: "bg-fg-secondary" },
    { label: "Proyek", value: data.projects, dot: "bg-border-strong" },
  ];

  return (
    <section
      aria-labelledby="progress-heading"
      className="flex flex-col rounded-card bg-bg-surface pb-5 pl-6 pr-4 pt-6"
    >
      <h2 id="progress-heading" className="text-lg font-semibold leading-[25px]">
        Progres
      </h2>

      <div className="flex flex-1 items-center justify-between gap-2">
        <ul className="space-y-2 pb-[18px]">
          {items.map((item) => (
            <li key={item.label} className="flex items-center gap-3">
              <span className={`h-2 w-2 shrink-0 rounded-full ${item.dot}`} aria-hidden="true" />
              <span>
                <span className="block text-base font-semibold leading-[22px]">{item.value}%</span>
                <span className="block text-[13px] leading-[18px] text-fg-secondary">
                  {item.label}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-3 pt-[15px]">
          <Rings
            size={116}
            strokeWidth={7}
            trackClassName="stroke-bg-elevated"
            label={items.map((item) => `${item.label} ${item.value}%`).join(", ")}
            rings={[
              { value: data.tasks, radius: 54, className: "stroke-accent-primary" },
              { value: data.budget, radius: 42, className: "stroke-fg-secondary" },
              { value: data.projects, radius: 30, className: "stroke-border-strong" },
            ]}
          />
          <Link to="/analytics" className={`${pillButtonClass} w-[116px]`}>
            Lihat analitik
          </Link>
        </div>
      </div>
    </section>
  );
}
