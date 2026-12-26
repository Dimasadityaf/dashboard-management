import { format } from "date-fns";
import { Plus, X } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { TaskPriority } from "@/features/dashboard/types";
import { focusRingClass } from "@/shared/components/uiStyles";
import { MAX_DATE } from "@/shared/utils/dateHelpers";

interface AddTaskCardProps {
  onAdd: (title: string, priority: TaskPriority, deadline: string | null) => Promise<boolean>;
  className?: string;
}

const fieldClass =
  "h-9 w-full min-w-0 rounded-xl bg-bg-elevated px-3 text-[13px] text-fg-primary placeholder:text-fg-secondary focus:outline-none focus:ring-2 focus:ring-fg-primary";

/** Kartu putus-putus yang berubah menjadi form tambah tugas cepat saat ditekan. */
export function AddTaskCard({ onAdd, className = "" }: AddTaskCardProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("sedang");
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) titleRef.current?.focus();
  }, [open]);

  const openForm = () => {
    setTitle("");
    setPriority("sedang");
    // Terisi hari ini supaya tugas baru langsung tampil di Tenggat berikutnya; boleh dikosongkan.
    setDeadline(format(new Date(), "yyyy-MM-dd"));
    setOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    const saved = await onAdd(trimmed, priority, deadline || null);
    setSaving(false);
    if (saved) setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Escape") setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={openForm}
        className={`relative flex min-h-[172px] items-center justify-center gap-2 rounded-[20px] text-sm font-semibold transition-colors hover:bg-white/40 ${focusRingClass} ${className}`}
      >
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          <rect
            x="0.6"
            y="0.6"
            rx="19.4"
            fill="none"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            className="stroke-fg-primary"
            style={{ width: "calc(100% - 1.2px)", height: "calc(100% - 1.2px)" }}
          />
        </svg>
        <Plus size={24} aria-hidden="true" />
        Tambah tugas
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      aria-label="Tambah tugas"
      className={`flex min-h-[172px] min-w-0 flex-col justify-between gap-2 rounded-[20px] bg-bg-surface p-4 ${className}`}
    >
      <input
        ref={titleRef}
        type="text"
        aria-label="Judul tugas"
        placeholder="Judul tugas"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className={fieldClass}
      />
      <input
        type="date"
        max={MAX_DATE}
        aria-label="Tenggat"
        value={deadline}
        onChange={(event) => setDeadline(event.target.value)}
        className={fieldClass}
      />
      <div className="flex items-center gap-2">
        <select
          aria-label="Prioritas"
          value={priority}
          onChange={(event) => setPriority(event.target.value as TaskPriority)}
          className={`${fieldClass} flex-1 cursor-pointer px-2`}
        >
          <option value="rendah">Rendah</option>
          <option value="sedang">Sedang</option>
          <option value="tinggi">Tinggi</option>
        </select>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Batal"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg-elevated hover:bg-border-default ${focusRingClass}`}
        >
          <X size={18} aria-hidden="true" />
        </button>
        <button
          type="submit"
          disabled={!title.trim() || saving}
          aria-label="Simpan tugas"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-primary text-white hover:bg-accent-hover disabled:opacity-40 ${focusRingClass}`}
        >
          <Plus size={18} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
