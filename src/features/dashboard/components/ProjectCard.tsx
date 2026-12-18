import type { ProjectWithStats } from "@/features/dashboard/types";
import { Badge, getProjectStatusBadge } from "@/shared/components/Badge";
import { Card } from "@/shared/components/Card";
import { formatDate } from "@/shared/utils/dateHelpers";
import { formatRupiah } from "@/shared/utils/formatRupiah";

const STATUS_LABEL: Record<ProjectWithStats["status"], string> = {
  aktif: "Aktif",
  selesai: "Selesai",
  dihentikan: "Dihentikan",
};

interface ProjectCardProps {
  project: ProjectWithStats;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const progress = Math.min(100, Math.max(0, project.progress));
  const budgetPercent =
    project.totalBudget > 0
      ? Math.min(100, Math.max(0, Math.round((project.budgetUsed / project.totalBudget) * 100)))
      : 0;
  const overBudget = project.totalBudget > 0 && project.budgetUsed > project.totalBudget;

  return (
    <Card variant="default" className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: project.color }}
            aria-hidden="true"
          />
          <h3 className="truncate font-semibold text-fg-primary">{project.name}</h3>
        </div>
        <Badge variant={getProjectStatusBadge(project.status)} size="sm">
          {STATUS_LABEL[project.status]}
        </Badge>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs text-fg-secondary">
          <span>Progress</span>
          <span className="font-medium text-fg-primary">{progress}%</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-bg-elevated"
          role="progressbar"
          aria-label={`Progress ${project.name}`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full"
            style={{ width: `${progress}%`, backgroundColor: project.color }}
          />
        </div>
        <p className="mt-1.5 text-xs text-fg-secondary">
          {project.taskDone}/{project.taskTotal} tugas selesai
        </p>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-fg-secondary">
          <span>Budget</span>
          <span
            className={`text-right font-medium ${overBudget ? "text-status-danger" : "text-fg-primary"}`}
          >
            {formatRupiah(project.budgetUsed)} / {formatRupiah(project.totalBudget)}
          </span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-bg-elevated"
          role="progressbar"
          aria-label={`Budget terpakai ${project.name}`}
          aria-valuenow={budgetPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-full rounded-full ${overBudget ? "bg-status-danger" : "bg-accent-primary"}`}
            style={{ width: `${budgetPercent}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border-default pt-3 text-xs text-fg-secondary">
        <span>Deadline</span>
        <span className="font-medium text-fg-primary">{formatDate(project.deadline)}</span>
      </div>
    </Card>
  );
}
