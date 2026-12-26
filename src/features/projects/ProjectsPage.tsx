import { format } from "date-fns";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { createProject, deleteProject, updateProject } from "@/api/db";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import type { ProjectInput, ProjectWithStats } from "@/features/dashboard/types";
import { Badge, getProjectStatusBadge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { DataFeedback } from "@/shared/components/DataFeedback";
import {
  inputClass,
  labelClass,
  pageContainerClass,
  selectClass,
} from "@/shared/components/formStyles";
import { PROJECT_COLORS } from "@/shared/constants/colors";
import { formatDate, MAX_DATE } from "@/shared/utils/dateHelpers";
import { formatRupiah } from "@/shared/utils/formatRupiah";

const STATUS_LABEL: Record<ProjectWithStats["status"], string> = {
  aktif: "Aktif",
  selesai: "Selesai",
  dihentikan: "Dihentikan",
};

function emptyForm(): ProjectInput {
  return {
    name: "",
    description: "",
    startDate: format(new Date(), "yyyy-MM-dd"),
    deadline: "",
    status: "aktif",
    totalBudget: 0,
    color: PROJECT_COLORS[0],
  };
}

export default function ProjectsPage() {
  const projects = useDashboardStore((state) => state.projectsSummary);
  const fetchAll = useDashboardStore((state) => state.fetchAll);
  const showToast = useUIStore((state) => state.showToast);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectInput>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm());
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (project: ProjectWithStats) => {
    setEditingId(project.id);
    setForm({
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      deadline: project.deadline,
      status: project.status,
      totalBudget: project.totalBudget,
      color: project.color || PROJECT_COLORS[0],
    });
    setError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm());
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.name.trim() || !form.startDate || !form.deadline) {
      setError("Nama, tanggal mulai, dan tenggat wajib diisi.");
      return;
    }
    if (form.totalBudget < 0 || Number.isNaN(form.totalBudget)) {
      setError("Anggaran tidak boleh kurang dari nol.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateProject(editingId, form);
      } else {
        await createProject(form);
      }
      await fetchAll();
      showToast(editingId ? "Proyek diperbarui." : "Proyek dibuat.");
      closeForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Proyek gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: ProjectWithStats) => {
    if (!window.confirm(`Hapus proyek "${project.name}"?`)) return;
    try {
      await deleteProject(project.id);
      await fetchAll();
      showToast("Proyek dihapus.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Proyek gagal dihapus.", "error");
    }
  };

  return (
    <div className={pageContainerClass}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] text-fg-primary">Proyek</h1>
          <p className="text-sm leading-5 text-fg-secondary">
            Kelola proyek, anggaran, dan tenggat.
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="gap-1.5">
          <Plus size={15} aria-hidden="true" />
          Proyek baru
        </Button>
      </header>

      <DataFeedback hasData={projects.length > 0} />

      {formOpen && (
        <Card variant="default" padding="none" className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-fg-primary">
              {editingId ? "Ubah proyek" : "Proyek baru"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Tutup form"
              className="rounded p-1 text-fg-secondary hover:bg-bg-elevated hover:text-fg-primary"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="project-name">
                  Nama
                </label>
                <input
                  id="project-name"
                  className={inputClass}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nama proyek"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="project-status">
                  Status
                </label>
                <select
                  id="project-status"
                  className={selectClass}
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as ProjectInput["status"] })
                  }
                >
                  <option value="aktif">Aktif</option>
                  <option value="selesai">Selesai</option>
                  <option value="dihentikan">Dihentikan</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="project-start">
                  Tanggal mulai
                </label>
                <input
                  id="project-start"
                  type="date"
                  max={MAX_DATE}
                  className={inputClass}
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="project-deadline">
                  Tenggat
                </label>
                <input
                  id="project-deadline"
                  type="date"
                  max={MAX_DATE}
                  className={inputClass}
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="project-budget">
                  Total anggaran (Rp)
                </label>
                <input
                  id="project-budget"
                  type="number"
                  min={0}
                  className={inputClass}
                  value={form.totalBudget}
                  onChange={(e) => setForm({ ...form, totalBudget: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="project-color">
                  Warna
                </label>
                <select
                  id="project-color"
                  className={selectClass}
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                >
                  {PROJECT_COLORS.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass} htmlFor="project-description">
                Deskripsi
              </label>
              <textarea
                id="project-description"
                rows={2}
                className={inputClass}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Boleh dikosongkan"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-status-danger">
                {error}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Button type="submit" size="sm" loading={saving}>
                {editingId ? "Simpan perubahan" : "Buat proyek"}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={closeForm}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {projects.length === 0 ? (
        <Card
          variant="default"
          padding="none"
          className="py-12 text-center text-sm text-fg-secondary"
        >
          Belum ada proyek. Tekan "Proyek baru" untuk menambahkan yang pertama.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const progress = Math.min(100, Math.max(0, project.progress));
            return (
              <Card key={project.id} variant="default" padding="none" className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.color || "rgb(var(--accent-primary))" }}
                      aria-hidden="true"
                    />
                    <h2 className="truncate text-sm font-semibold text-fg-primary">
                      {project.name}
                    </h2>
                  </div>
                  <Badge variant={getProjectStatusBadge(project.status)} size="sm">
                    {STATUS_LABEL[project.status]}
                  </Badge>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[13px] text-fg-secondary">
                    <span>Progres</span>
                    <span className="font-semibold text-fg-primary">{progress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-bg-elevated">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: project.color || "rgb(var(--accent-primary))",
                      }}
                    />
                  </div>
                  <p className="mt-1.5 text-[13px] text-fg-secondary">
                    {project.taskDone} dari {project.taskTotal} tugas selesai
                  </p>
                </div>

                <div className="space-y-1 text-[13px] text-fg-secondary">
                  <p className="flex justify-between gap-2">
                    <span>Terpakai</span>
                    <span className="font-medium text-fg-primary">
                      {formatRupiah(project.budgetUsed)} / {formatRupiah(project.totalBudget)}
                    </span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span>Tenggat</span>
                    <span className="font-medium text-fg-primary">
                      {formatDate(project.deadline)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 border-t border-bg-elevated pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEdit(project)}
                    className="gap-1.5"
                  >
                    <Pencil size={13} aria-hidden="true" />
                    Ubah
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(project)}
                    className="gap-1.5"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    Hapus
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
