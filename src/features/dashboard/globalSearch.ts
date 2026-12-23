import { formatDate } from "@/shared/utils/dateHelpers";
import { formatRupiah } from "@/shared/utils/formatRupiah";
import type { ProjectWithStats, TaskWithProject, TransactionWithProject } from "./types";

export interface SearchResult {
  id: string;
  group: "Proyek" | "Keuangan" | "Tugas";
  label: string;
  meta: string;
  to: string;
}

export function searchEverything(
  query: string,
  data: {
    projects: ProjectWithStats[];
    transactions: TransactionWithProject[];
    tasks: TaskWithProject[];
  },
  limit = 8,
): SearchResult[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];

  const matches = (value: string | null) => (value ?? "").toLowerCase().includes(needle);
  const results: SearchResult[] = [];

  for (const project of data.projects) {
    if (matches(project.name) || matches(project.description)) {
      results.push({
        id: `project-${project.id}`,
        group: "Proyek",
        label: project.name,
        meta: `Tenggat ${formatDate(project.deadline)}`,
        to: "/projects",
      });
    }
  }

  for (const transaction of data.transactions) {
    if (
      matches(transaction.description) ||
      matches(transaction.category) ||
      matches(transaction.notes)
    ) {
      results.push({
        id: `transaction-${transaction.id}`,
        group: "Keuangan",
        label: transaction.description,
        meta: `${transaction.category}, ${formatRupiah(transaction.amount)}`,
        to: "/finance",
      });
    }
  }

  for (const task of data.tasks) {
    if (matches(task.title) || matches(task.description)) {
      results.push({
        id: `task-${task.id}`,
        group: "Tugas",
        label: task.title,
        meta: task.projectName ?? "Pribadi",
        to: "/todos",
      });
    }
  }

  return results.slice(0, limit);
}
