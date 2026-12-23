import type { UpcomingTask } from "@/features/dashboard/dashboardMetrics";
import { checkboxClass } from "@/shared/components/uiStyles";

interface UpcomingTasksProps {
  total: number;
  tasks: UpcomingTask[];
  onComplete: (id: string) => void;
}

export function UpcomingTasks({ total, tasks, onComplete }: UpcomingTasksProps) {
  return (
    <section
      aria-labelledby="upcoming-heading"
      className="flex flex-col gap-3 rounded-card bg-bg-surface px-6 pb-[23px] pt-5"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="upcoming-heading" className="text-lg font-semibold leading-[25px]">
          Tenggat berikutnya
        </h2>
        <span className="text-[13px] text-fg-secondary">{total} tugas</span>
      </div>

      {tasks.length === 0 ? (
        <p className="my-auto text-sm text-fg-secondary">
          Belum ada tenggat. Beri tanggal pada tugas supaya muncul di sini.
        </p>
      ) : (
        <ul className="flex flex-1 flex-col">
          {tasks.map((task) => (
            <li key={task.id} className="flex max-h-12 min-h-8 flex-1 items-center">
              <label className="flex w-full cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={false}
                  onChange={() => onComplete(task.id)}
                  aria-label={task.title}
                  className={checkboxClass}
                />
                <span className="min-w-0 flex-1 truncate" title={task.title}>
                  {task.title}
                </span>
                <span className="shrink-0 text-[13px] font-normal text-fg-secondary">
                  {task.due}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
