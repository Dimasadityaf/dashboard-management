import { Clock } from "lucide-react";
import type { OverdueTask } from "@/features/dashboard/dashboardMetrics";
import type { TaskPriority } from "@/features/dashboard/types";
import { pillButtonClass } from "@/shared/components/uiStyles";
import { AddTaskCard } from "./AddTaskCard";
import { SectionHeader } from "./SectionHeader";

interface OverdueTasksProps {
  total: number;
  tasks: OverdueTask[];
  onComplete: (id: string) => void;
  onAdd: (title: string, priority: TaskPriority, deadline: string | null) => Promise<boolean>;
}

export function OverdueTasks({ total, tasks, onComplete, onAdd }: OverdueTasksProps) {
  return (
    <section aria-labelledby="overdue-heading" className="flex flex-col gap-2">
      <SectionHeader
        id="overdue-heading"
        title={`Perlu dikejar (${total})`}
        linkLabel="Semua tugas"
        to="/todos"
      />

      <div className="grid flex-1 grid-cols-3 gap-4">
        {tasks.length === 0 && (
          <p className="col-span-2 flex min-h-[172px] items-center justify-center rounded-[20px] bg-bg-surface p-4 text-center text-sm text-fg-secondary">
            Tidak ada tugas yang terlambat.
          </p>
        )}
        {tasks.map((task) => (
          <article
            key={task.id}
            className="flex min-h-[172px] min-w-0 flex-col justify-between rounded-[20px] bg-bg-surface p-4"
          >
            <div className="flex items-center justify-between">
              <Clock size={24} aria-hidden="true" />
              <button
                type="button"
                onClick={() => onComplete(task.id)}
                aria-label={`Selesai: ${task.title}`}
                className={pillButtonClass}
              >
                Selesai
              </button>
            </div>
            <div>
              <h3 className="truncate text-base font-semibold leading-[22px]" title={task.title}>
                {task.title}
              </h3>
              <p className="mt-1 truncate text-[13px] leading-[18px] text-fg-secondary">
                {task.project}
              </p>
            </div>
            <p className="text-[13px] font-semibold leading-[18px] text-status-danger">
              Terlambat {task.daysLate} hari
            </p>
          </article>
        ))}
        <AddTaskCard onAdd={onAdd} className={tasks.length === 1 ? "col-span-2" : ""} />
      </div>
    </section>
  );
}
