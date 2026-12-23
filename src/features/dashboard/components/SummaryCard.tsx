import type { SummaryData } from "@/features/dashboard/dashboardMetrics";

function Tile({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <div className={`flex h-[92px] flex-col items-center justify-center rounded-2xl ${tone}`}>
      <dd className="order-1 text-[26px] font-semibold leading-8">{value}</dd>
      <dt className="order-2 mt-1 text-[13px] leading-[18px]">{label}</dt>
    </div>
  );
}

export function SummaryCard({ data }: { data: SummaryData }) {
  return (
    <section
      aria-labelledby="summary-heading"
      className="flex flex-col justify-between gap-4 rounded-card bg-accent-primary p-6 text-white"
    >
      <h2 id="summary-heading" className="text-lg font-semibold leading-[25px]">
        Ringkasan
      </h2>

      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-3">
          <span className="text-4xl font-semibold leading-[43px]">{data.doneTasks}</span>
          <span className="w-[84px] text-[13px] leading-[18px] text-accent-muted">
            dari {data.totalTasks} tugas selesai
          </span>
        </p>
        <span className="h-8 w-px bg-fg-secondary" aria-hidden="true" />
        <p className="flex items-center gap-3">
          <span className="text-4xl font-semibold leading-[43px]">{data.activeProjects}</span>
          <span className="w-12 text-[13px] leading-[18px] text-accent-muted">proyek aktif</span>
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3 text-fg-primary">
        <Tile value={data.openTasks} label="Terbuka" tone="bg-accent-muted" />
        <Tile value={data.importantTasks} label="Penting" tone="bg-border-default" />
        <Tile value={data.overdueTasks} label="Terlambat" tone="bg-bg-surface" />
      </dl>
    </section>
  );
}
