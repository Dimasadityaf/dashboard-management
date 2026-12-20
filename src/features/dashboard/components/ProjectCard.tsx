import type { DashboardProject } from "@/features/dashboard/dashboardMetrics";

interface ProjectCardProps {
  project: DashboardProject;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const progress = Math.min(100, Math.max(0, project.progress));

  return (
    <div className="flex min-h-[168px] flex-col rounded-xl border border-border-default bg-bg-primary/60 p-4">
      <h3 className="text-sm font-semibold text-fg-primary">{project.name}</h3>

      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-fg-secondary">
          <span>Progress</span>
          <span className="font-semibold text-fg-primary">{progress}%</span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-bg-elevated"
          role="progressbar"
          aria-label={`Progress ${project.name}`}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#ff8a4c] to-accent-primary"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-auto pt-5">
        <p className="text-[11px] text-fg-secondary">Milestone:</p>
        <p
          className="mt-0.5 truncate text-sm font-semibold text-fg-primary"
          title={project.milestone}
        >
          {project.milestone}
        </p>
        <p className="mt-1 text-[11px] text-fg-secondary">Due: {project.due}</p>
      </div>
    </div>
  );
}
