import type { DashboardProject } from "@/features/dashboard/dashboardMetrics";
import { Card } from "@/shared/components/Card";
import { ProjectCard } from "./ProjectCard";

export function ProjectCardList({ projects }: { projects: DashboardProject[] }) {
  return (
    <Card variant="default" padding="none" className="h-full p-5">
      <h2 className="text-base font-semibold text-fg-primary">Current Projects</h2>

      {projects.length === 0 ? (
        <p className="mt-6 text-center text-xs text-fg-secondary">
          No active projects yet. Add one on the Projects page.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </Card>
  );
}
