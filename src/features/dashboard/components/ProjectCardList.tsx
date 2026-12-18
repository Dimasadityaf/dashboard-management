import { FolderOpen } from "lucide-react";
import { useDashboardLoading } from "@/features/dashboard/hooks/useDashboardMetrics";
import { useProjectsSummary } from "@/features/dashboard/hooks/useProjectsSummary";
import { Card } from "@/shared/components/Card";
import { ProjectCard } from "./ProjectCard";

export function ProjectCardList() {
  const projects = useProjectsSummary();
  const loading = useDashboardLoading();

  return (
    <section aria-labelledby="projects-heading" className="space-y-3">
      <h2
        id="projects-heading"
        className="text-xs font-medium uppercase tracking-wider text-fg-secondary"
      >
        Daftar Proyek
      </h2>

      {loading && projects.length === 0 ? (
        <Card
          variant="default"
          padding="none"
          className="py-10 text-center text-sm text-fg-secondary"
        >
          Memuat proyek...
        </Card>
      ) : projects.length === 0 ? (
        <Card
          variant="default"
          padding="none"
          className="flex flex-col items-center gap-2 py-10 text-center text-sm text-fg-secondary"
        >
          <FolderOpen size={24} aria-hidden="true" />
          Belum ada proyek.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
