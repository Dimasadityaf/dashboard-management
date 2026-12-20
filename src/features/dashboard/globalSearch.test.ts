import { describe, expect, it } from "vitest";
import { searchEverything } from "./globalSearch";
import type { ProjectWithStats, TaskWithProject, TransactionWithProject } from "./types";

const projects: ProjectWithStats[] = [
  {
    id: "p1",
    name: "Website Redesign",
    description: "Revamp company site",
    startDate: "2026-11-01",
    deadline: "2026-12-31",
    status: "aktif",
    totalBudget: 10000000,
    color: "#FF6B35",
    progress: 50,
    budgetUsed: 2000000,
    taskTotal: 2,
    taskDone: 1,
  },
];

const transactions: TransactionWithProject[] = [
  {
    id: "tr1",
    date: "2026-12-05",
    description: "Makan team",
    amount: 300000,
    type: "pengeluaran",
    category: "Makanan",
    notes: "Lunch with client",
    projectId: "p1",
    projectName: "Website Redesign",
  },
  {
    id: "tr2",
    date: "2026-12-06",
    description: "Gaji",
    amount: 10000000,
    type: "pemasukan",
    category: "Gaji",
    notes: null,
    projectId: null,
    projectName: null,
  },
];

const tasks: TaskWithProject[] = [
  {
    id: "t1",
    title: "Review invoice",
    description: "Check freelancer invoice",
    status: "todo",
    priority: "tinggi",
    deadline: "2026-12-24",
    projectId: "p1",
    projectName: "Website Redesign",
  },
];

describe("searchEverything", () => {
  it("returns nothing for blank queries", () => {
    expect(searchEverything("   ", { projects, transactions, tasks })).toEqual([]);
  });

  it("matches projects, transactions, and tasks case-insensitively", () => {
    const data = { projects, transactions, tasks };

    expect(searchEverything("website", data)).toEqual([
      {
        id: "project-p1",
        group: "Projects",
        label: "Website Redesign",
        meta: "Deadline 2026-12-31",
        to: "/projects",
      },
    ]);

    expect(searchEverything("lunch", data)).toEqual([
      {
        id: "transaction-tr1",
        group: "Finances",
        label: "Makan team",
        meta: "Makanan · Rp 300.000",
        to: "/finance",
      },
    ]);

    expect(searchEverything("INVOICE", data)).toEqual([
      {
        id: "task-t1",
        group: "Tasks",
        label: "Review invoice",
        meta: "Website Redesign",
        to: "/todos",
      },
    ]);
  });

  it("respects the result limit", () => {
    expect(searchEverything("a", { projects, transactions, tasks }, 1)).toHaveLength(1);
  });
});
