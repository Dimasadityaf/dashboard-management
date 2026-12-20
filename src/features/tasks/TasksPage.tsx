import { format, parseISO } from "date-fns";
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

const STATUS_LABEL: Record<TaskWithProject["status"], string> = {
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Done",
};

const PRIORITY_LABEL: Record<TaskWithProject["priority"], string> = {
  tinggi: "High",
  sedang: "Medium",
  rendah: "Low",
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
  if (!value) return "No deadline";
  const date = parseISO(value);
  return Number.isNaN(date.getTime()) ? value : format(date, "MMM d, yyyy");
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
      setError("Title is required.");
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
      showToast(editingId ? "Task updated." : "Task created.");
      closeForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (task: TaskWithProject) => {
    try {
      await updateTask(task.id, toInput(task, task.status === "done" ? "todo" : "done"));
      await fetchAll();
      showToast(task.status === "done" ? "Task reopened." : "Task completed.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update task.", "error");
      await fetchAll();
    }
  };

  const handleDelete = async (task: TaskWithProject) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      await fetchAll();
      showToast("Task deleted.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete task.", "error");
    }
  };

  return (
    <div className={pageContainerClass}>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg-primary">Tasks &amp; To-Do</h1>
          <p className="mt-1 text-xs text-fg-secondary">
            Track tasks, priorities, deadlines, and project assignments.
          </p>
        </div>
        <Button size="sm" onClick={openNew} className="gap-1.5">
          <Plus size={15} aria-hidden="true" />
          New Task
        </Button>
      </header>

      <DataFeedback hasData={tasks.length > 0} />

      {formOpen && (
        <Card variant="default" padding="none" className="p-5">
          <h2 className="mb-4 text-base font-semibold text-fg-primary">
            {editingId ? "Edit Task" : "New Task"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="task-title">
                  Title
                </label>
                <input
                  id="task-title"
                  className={inputClass}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Task title"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="task-project">
                  Project
                </label>
                <select
                  id="task-project"
                  className={selectClass}
                  value={form.projectId ?? ""}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value || null })}
                >
                  <option value="">Personal (no project)</option>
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
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="task-priority">
                  Priority
                </label>
                <select
                  id="task-priority"
                  className={selectClass}
                  value={form.priority}
                  onChange={(e) =>
                    setForm({ ...form, priority: e.target.value as TaskInput["priority"] })
                  }
                >
                  <option value="rendah">Low</option>
                  <option value="sedang">Medium</option>
                  <option value="tinggi">High</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="task-deadline">
                  Deadline (optional)
                </label>
                <input
                  id="task-deadline"
                  type="date"
                  className={inputClass}
                  value={form.deadline ?? ""}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value || null })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="task-description">
                  Description
                </label>
                <input
                  id="task-description"
                  className={inputClass}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Optional description"
                />
              </div>
            </div>
            {error && (
              <p role="alert" className="text-xs text-status-danger">
                {error}
              </p>
            )}
            <div className="flex items-center gap-2">
              <Button type="submit" size="sm" loading={saving}>
                {editingId ? "Save Changes" : "Create Task"}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={closeForm}>
                Cancel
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
          No tasks yet. Click "New Task" to add one.
        </Card>
      ) : (
        <Card variant="default" padding="none" className="overflow-hidden">
          <ul className="divide-y divide-border-default/70">
            {tasks.map((task) => (
              <li key={task.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-xs">
                <input
                  type="checkbox"
                  checked={task.status === "done"}
                  onChange={() => handleToggle(task)}
                  aria-label={`Mark "${task.title}" as ${task.status === "done" ? "to do" : "done"}`}
                  className="h-4 w-4 shrink-0 cursor-pointer rounded accent-[#ff4f2a]"
                />
                <div className="min-w-[160px] flex-1">
                  <p
                    className={`font-medium ${
                      task.status === "done" ? "text-fg-secondary line-through" : "text-fg-primary"
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-[11px] text-fg-secondary">
                    {task.projectName ?? "Personal"} · {formatDisplayDate(task.deadline)}
                  </p>
                </div>
                <span className="w-20 shrink-0 text-fg-secondary">{STATUS_LABEL[task.status]}</span>
                <Badge variant={getTaskPriorityBadge(task.priority)} size="sm">
                  {PRIORITY_LABEL[task.priority]}
                </Badge>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(task)}>
                    Edit
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(task)}>
                    Delete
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
