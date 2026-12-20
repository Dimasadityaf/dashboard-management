import { Check, ChevronDown, Plus } from "lucide-react";
import { type FormEvent, useState } from "react";
import type {
  TodoCategoryTone,
  TodoDisplay,
  TodoTagTone,
} from "@/features/dashboard/dashboardMetrics";
import type { TaskPriority } from "@/features/dashboard/types";
import { Card } from "@/shared/components/Card";

const CATEGORY_STYLES: Record<TodoCategoryTone, string> = {
  project: "bg-[#2b2050] text-[#b79bff]",
  finance: "bg-[#3a2410] text-[#ffb35c]",
  documentation: "bg-[#16324a] text-[#6db8ff]",
};

const TAG_STYLES: Record<TodoTagTone, string> = {
  priority: "bg-[#3a1c12] text-[#ff7a4d]",
  time: "bg-[#3a2a12] text-[#ffb35c]",
  pending: "bg-[#3a2a12] text-[#ffb35c]",
  neutral: "bg-bg-elevated text-fg-secondary",
};

type FilterKey = "all" | "high" | "projects" | "personal";

interface TodoListProps {
  todos: TodoDisplay[];
  onToggle: (id: string, done: boolean) => void;
  onAdd: (title: string, priority: TaskPriority) => void;
}

export function TodoList({ todos, onToggle, onAdd }: TodoListProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("sedang");

  const filters: { key: FilterKey; label: string; count: number }[] = [
    { key: "all", label: "All", count: todos.length },
    {
      key: "high",
      label: "High Priority",
      count: todos.filter((t) => t.tag?.tone === "priority").length,
    },
    {
      key: "projects",
      label: "Projects",
      count: todos.filter((t) => t.category?.label !== "Personal").length,
    },
    {
      key: "personal",
      label: "Personal",
      count: todos.filter((t) => t.category?.label === "Personal").length,
    },
  ];

  const visibleTodos = todos
    .filter((todo) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "high") return todo.tag?.tone === "priority";
      if (activeFilter === "projects") return todo.category?.label !== "Personal";
      return todo.category?.label === "Personal";
    })
    .slice(0, 5);

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    onAdd(title, newPriority);
    setNewTitle("");
  };

  return (
    <Card variant="default" padding="none" className="flex h-full flex-col p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-fg-primary">Your To-Do List</h2>
        <div className="flex flex-wrap items-center gap-1">
          {filters.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setActiveFilter(filter.key)}
                aria-pressed={isActive}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary ${
                  isActive
                    ? "bg-bg-elevated text-accent-primary"
                    : "text-fg-secondary hover:bg-bg-elevated/60 hover:text-fg-primary"
                }`}
              >
                {filter.label} ({filter.count})
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-3 divide-y divide-border-default/70">
        {visibleTodos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-3 py-2.5">
            <label className="relative flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center">
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => onToggle(todo.id, todo.done)}
                aria-label={todo.title}
                className="peer h-4 w-4 cursor-pointer appearance-none rounded border border-fg-secondary/50 bg-transparent transition-colors checked:border-accent-primary checked:bg-gradient-to-br checked:from-accent-hover checked:to-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
              />
              <Check
                size={11}
                strokeWidth={3}
                aria-hidden="true"
                className="pointer-events-none absolute text-white opacity-0 peer-checked:opacity-100"
              />
            </label>
            <span className="min-w-0 flex-1 truncate text-xs text-fg-primary">{todo.title}</span>
            <span className="flex shrink-0 items-center gap-1.5">
              {todo.category && (
                <span
                  className={`max-w-[120px] truncate rounded-md px-2 py-0.5 text-[10px] font-medium ${CATEGORY_STYLES[todo.category.tone]}`}
                >
                  {todo.category.label}
                </span>
              )}
              {todo.tag && (
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${TAG_STYLES[todo.tag.tone]}`}
                >
                  {todo.tag.label}
                </span>
              )}
            </span>
          </li>
        ))}
        {visibleTodos.length === 0 && (
          <li className="py-4 text-center text-xs text-fg-secondary">No tasks in this view.</li>
        )}
      </ul>

      <form
        onSubmit={handleAdd}
        className="mt-auto flex items-center gap-2 border-t border-border-default pt-3"
      >
        <Plus size={14} aria-hidden="true" className="shrink-0 text-fg-secondary" />
        <input
          type="text"
          aria-label="Quick add task"
          placeholder="Quick Add Task..."
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-xs text-fg-primary placeholder:text-fg-secondary/70 focus:outline-none"
        />
        <label className="inline-flex shrink-0 items-center gap-1 text-[11px] text-fg-secondary">
          <span className="sr-only">Priority</span>
          <select
            aria-label="Category tag selector"
            value={newPriority}
            onChange={(event) => setNewPriority(event.target.value as TaskPriority)}
            className="cursor-pointer appearance-none bg-transparent pr-4 text-[11px] text-fg-secondary focus:outline-none"
          >
            <option className="bg-bg-surface" value="rendah">
              Low
            </option>
            <option className="bg-bg-surface" value="sedang">
              Medium
            </option>
            <option className="bg-bg-surface" value="tinggi">
              High
            </option>
          </select>
          <ChevronDown size={12} aria-hidden="true" />
        </label>
      </form>
    </Card>
  );
}
