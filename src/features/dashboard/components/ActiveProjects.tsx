import type { DashboardProject } from "@/features/dashboard/dashboardMetrics";
import { Rings } from "./Rings";
import { SectionHeader } from "./SectionHeader";

function ProjectCard({ project }: { project: DashboardProject }) {
  const percent = project.total > 0 ? (project.done / project.total) * 100 : 0;

  return (
    <article className="flex min-h-[172px] min-w-0 flex-col justify-between rounded-3xl bg-accent-primary p-5 text-white">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold leading-[22px]" title={project.name}>
            {project.name}
          </h3>
          <p className="mt-1 text-[13px] leading-[18px] text-accent-muted">Tenggat {project.due}</p>
        </div>
        <Rings
          size={44}
          strokeWidth={4}
          trackClassName="stroke-fg-secondary"
          label={`${project.done} dari ${project.total} tugas selesai`}
          rings={[{ value: percent, radius: 19, className: "stroke-white" }]}
        >
          <span className="relative text-xs font-semibold">
            {project.done}/{project.total}
          </span>
        </Rings>
      </div>
      <div className="text-[13px] leading-[18px]">
        <p className="truncate" title={project.next ?? undefined}>
          {project.next ? `Berikutnya: ${project.next}` : "Belum ada tugas terbuka"}
        </p>
        <p className="mt-1 truncate text-accent-muted">{project.budget}</p>
      </div>
    </article>
  );
}

export function ActiveProjects({ projects }: { projects: DashboardProject[] }) {
  return (
    <section aria-labelledby="projects-heading" className="flex min-w-0 flex-col gap-2">
      <SectionHeader
        id="projects-heading"
        title="Proyek berjalan"
        linkLabel="Semua proyek"
        to="/projects"
      />
      {projects.length === 0 ? (
        <p className="flex min-h-[172px] flex-1 items-center justify-center rounded-3xl bg-accent-primary p-5 text-center text-sm text-accent-muted">
          Belum ada proyek aktif. Tambahkan lewat halaman Proyek.
        </p>
      ) : (
        <div className={`grid flex-1 gap-4 ${projects.length > 1 ? "grid-cols-2" : ""}`}>
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
