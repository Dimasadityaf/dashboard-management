import { Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import { createTask, deleteTask, updateTask } from "@/api/db";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import type { TaskInput, TaskWithProject } from "@/features/dashboard/types";
import { Badge, getTaskPriorityBadge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { DataFeedback } from "@/shared/components/DataFeedback";
import {
  inputClass,
  labelClass,
  pageContainerClass,
  selectClass,
} from "@/shared/components/formStyles";
import { checkboxClass } from "@/shared/components/uiStyles";
import { formatDate, MAX_DATE } from "@/shared/utils/dateHelpers";

const STATUS_LABEL: Record<TaskWithProject["status"], string> = {
  todo: "Belum mulai",
  "in-progress": "Dikerjakan",
  done: "Selesai",
};

const PRIORITY_LABEL: Record<TaskWithProject["priority"], string> = {
  tinggi: "Tinggi",
  sedang: "Sedang",
  rendah: "Rendah",
};

function emptyForm(): TaskInput {
  return {
    title: "",
    description: "",
    status: "todo",
    priority: "sedang",
    deadline: null,
    projectId: null,
  };
}

function formatDisplayDate(value: string | null): string {
  return value ? formatDate(value) : "Tanpa tenggat";
}

function toInput(task: TaskWithProject, status: TaskWithProject["status"]): TaskInput {
  return {
    title: task.title,
    description: task.description ?? "",
    status,
    priority: task.priority,
    deadline: task.deadline,
    projectId: task.projectId,
  };
}

export default function TasksPage() {
  const tasks = useDashboardStore((state) => state.tasks);
  const projects = useDashboardStore((state) => state.projectsSummary);
  const fetchAll = useDashboardStore((state) => state.fetchAll);
  const showToast = useUIStore((state) => state.showToast);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TaskInput>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm());
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (task: TaskWithProject) => {
    setEditingId(task.id);
    setForm(toInput(task, task.status));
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
    if (!form.title.trim()) {
      setError("Judul wajib diisi.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const input: TaskInput = { ...form, title: form.title.trim() };
      if (editingId) {
        await updateTask(editingId, input);
      } else {
        await createTask(input);
      }
      await fetchAll();
      showToast(editingId ? "Tugas diperbarui." : "Tugas dibuat.");
      closeForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Tugas gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (task: TaskWithProject) => {
    try {
      await updateTask(task.id, toInput(task, task.status === "done" ? "todo" : "done"));
      await fetchAll();
      showToast(task.status === "done" ? "Tugas dibuka lagi." : "Tugas selesai.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Tugas gagal diperbarui.", "error");
      await fetchAll();
    }
  };

  const handleDelete = async (task: TaskWithProject) => {
    if (!window.confirm(`Hapus tugas "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      await fetchAll();
      showToast("Tugas dihapus.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Tugas gagal dihapus.", "error");
    }
  };

  return (
    <div className={pageContainerClass}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-[34px] text-fg-primary">Tugas</h1>
          <p className="text-sm leading-5 text-fg-secondary">
            Pantau tugas, prioritas, tenggat, dan proyeknya.
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="gap-1.5">
          <Plus size={15} aria-hidden="true" />
          Tugas baru
        </Button>
      </header>

      <DataFeedback hasData={tasks.length > 0} />

      {formOpen && (
        <Card variant="default" padding="none" className="p-5">
          <h2 className="mb-4 text-lg font-semibold text-fg-primary">
            {editingId ? "Ubah tugas" : "Tugas baru"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="task-title">
                  Judul
                </label>
                <input
                  id="task-title"
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Judul tugas"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="task-project">
                  Proyek
                </label>
                <select
                  id="task-project"
                  className={selectClass}
                  value={form.projectId ?? ""}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value || null })}
                >
                  <option value="">Pribadi (tanpa proyek)</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="task-status">
                  Status
                </label>
                <select
                  id="task-status"
                  className={selectClass}
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as TaskInput["status"] })
                  }
                >
                  <option value="todo">Belum mulai</option>
                  <option value="in-progress">Dikerjakan</option>
                  <option value="done">Selesai</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="task-priority">
                  Prioritas
                </label>
                <select
                  id="task-priority"
                  className={selectClass}
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value as TaskInput["priority"] })
                  }
                >
                  <option value="rendah">Rendah</option>
                  <option value="sedang">Sedang</option>
                  <option value="tinggi">Tinggi</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="task-deadline">
                  Tenggat (opsional)
                </label>
                <input
                  id="task-deadline"
                  type="date"
                  max={MAX_DATE}
                  className={inputClass}
                  value={form.deadline ?? ""}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value || null })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="task-description">
                  Deskripsi
                </label>
                <input
                  id="task-description"
                  className={inputClass}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Boleh dikosongkan"
                />
              </div>
            </div>
            {error && (
              <p role="alert" className="text-sm text-status-danger">
                {error}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Button type="submit" size="sm" loading={saving}>
                {editingId ? "Simpan perubahan" : "Buat tugas"}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={closeForm}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tasks.length === 0 ? (
        <Card
          variant="default"
          padding="none"
          className="py-12 text-center text-sm text-fg-secondary"
        >
          Belum ada tugas. Tekan "Tugas baru" untuk menambahkan.
        </Card>
      ) : (
        <Card variant="default" padding="none" className="overflow-hidden">
          <ul className="divide-y divide-bg-elevated">
            {tasks.map((task) => (
              <li key={task.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                <input
                  type="checkbox"
                  checked={task.status === "done"}
                  onChange={() => handleToggle(task)}
                  aria-label={`Tandai "${task.title}" ${task.status === "done" ? "belum selesai" : "selesai"}`}
                  className={checkboxClass}
                />
                <div className="min-w-[160px] flex-1">
                  <p
                    className={`font-medium ${
                      task.status === "done" ? "text-fg-secondary line-through" : "text-fg-primary"
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-[13px] text-fg-secondary">
                    {task.projectName ?? "Pribadi"}, {formatDisplayDate(task.deadline)}
                  </p>
                </div>
                <span className="w-24 shrink-0 text-fg-secondary">{STATUS_LABEL[task.status]}</span>
                <Badge variant={getTaskPriorityBadge(task.priority)} size="sm">
                  {PRIORITY_LABEL[task.priority]}
                </Badge>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(task)}>
                    Ubah
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(task)}>
                    Hapus
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
