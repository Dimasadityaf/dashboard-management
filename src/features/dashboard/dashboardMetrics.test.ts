import { describe, expect, it } from "vitest";
import { buildDashboardView } from "./dashboardMetrics";
import type { ProjectWithStats, TaskWithProject, TransactionWithProject } from "./types";

const today = new Date(2026, 11, 23, 9);

const website: ProjectWithStats = {
  id: "p1",
  name: "Website Redesign",
  description: "",
  startDate: "2026-11-01",
  deadline: "2027-05-27",
  status: "aktif",
  totalBudget: 50000000,
  color: "#FF6B35",
  progress: 33,
  budgetUsed: 4700000,
  taskTotal: 3,
  taskDone: 1,
};

function task(overrides: Partial<TaskWithProject>): TaskWithProject {
  return {
    id: "t",
    title: "Tugas",
    description: null,
    status: "todo",
    priority: "sedang",
    deadline: null,
    projectId: null,
    projectName: null,
    ...overrides,
  };
}

function transaction(overrides: Partial<TransactionWithProject>): TransactionWithProject {
  return {
    id: "tr",
    date: "2026-12-05",
    description: "Transaksi",
    amount: 1000000,
    type: "pengeluaran",
    category: "Lainnya",
    notes: null,
    projectId: null,
    projectName: null,
    ...overrides,
  };
}

const input = {
  today,
  metrics: { incomeThisMonth: 22000000, expenseThisMonth: 7450000 },
  projectsSummary: [
    website,
    { ...website, id: "p2", name: "Mobile App", progress: 50 },
    { ...website, id: "p3", name: "Legacy Migration", status: "dihentikan" as const },
  ],
  cashflowData: [
    { month: "2026-08", label: "Agu 26", income: 20000000, expense: 5400000 },
    { month: "2026-12", label: "Des 26", income: 22000000, expense: 7450000 },
  ],
  tasks: [
    task({ id: "none", title: "Tanpa tanggal" }),
    task({ id: "later", title: "Nanti", deadline: "2027-03-02" }),
    task({ id: "today", title: "Hari ini", deadline: "2026-12-23", priority: "tinggi" }),
    task({ id: "next", title: "Homepage", deadline: "2027-02-11", projectId: "p1" }),
    task({ id: "late-1", title: "Kemarin", deadline: "2026-12-22" }),
    task({
      id: "late-2",
      title: "Migration scripts",
      deadline: "2026-08-16",
      projectName: "Legacy Migration",
    }),
    task({ id: "done", title: "Beres", status: "done", deadline: "2026-01-01" }),
  ],
  transactions: [
    transaction({ id: "a", date: "2026-12-01", description: "Lama" }),
    transaction({ id: "b", date: "2026-12-03", description: "Transport", amount: 550000 }),
    transaction({
      id: "c",
      date: "2026-12-04",
      description: "Freelance",
      amount: 7000000,
      type: "pemasukan",
    }),
    transaction({ id: "d", date: "2026-12-02", description: "Reksadana", amount: 5000000 }),
  ],
};

describe("buildDashboardView", () => {
  it("counts tasks and active projects for the summary card", () => {
    expect(buildDashboardView(input).summary).toEqual({
      doneTasks: 1,
      totalTasks: 7,
      activeProjects: 2,
      openTasks: 6,
      importantTasks: 1,
      overdueTasks: 2,
    });
  });

  it("derives the three progress rings and the month balance", () => {
    const view = buildDashboardView(input);
    expect(view.progress).toEqual({ tasks: 14, budget: 34, projects: 42 });
    expect(view.balance).toEqual({ month: "Desember", amount: "Rp 14.550.000" });
    expect(view.cashflow.map((point) => point.month)).toEqual(["Agu", "Des"]);
  });

  it("lists dated open tasks from today onwards, soonest first", () => {
    const { upcoming } = buildDashboardView(input);
    expect(upcoming.total).toBe(3);
    expect(upcoming.items).toEqual([
      { id: "today", title: "Hari ini", due: "Hari ini" },
      { id: "next", title: "Homepage", due: "11 Feb" },
      { id: "later", title: "Nanti", due: "2 Mar" },
    ]);
  });

  it("lists overdue tasks, the longest overdue first", () => {
    const { overdue } = buildDashboardView(input);
    expect(overdue.total).toBe(2);
    expect(overdue.items).toEqual([
      { id: "late-2", title: "Migration scripts", project: "Legacy Migration", daysLate: 129 },
      { id: "late-1", title: "Kemarin", project: "Pribadi", daysLate: 1 },
    ]);
  });

  it("describes active projects and the newest transactions", () => {
    const view = buildDashboardView(input);
    expect(view.projects).toHaveLength(2);
    expect(view.projects[0]).toEqual({
      id: "p1",
      name: "Website Redesign",
      due: "27 Mei 2027",
      done: 1,
      total: 3,
      next: "Homepage",
      budget: "Rp 4,7 jt terpakai dari Rp 50 jt",
    });
    expect(view.projects[1].next).toBeNull();
    expect(view.transactions).toEqual([
      { id: "c", label: "Freelance", amount: "+Rp 7.000.000" },
      { id: "b", label: "Transport", amount: "-Rp 550.000" },
      { id: "d", label: "Reksadana", amount: "-Rp 5.000.000" },
    ]);
  });

  it("shows how far spending exceeds income", () => {
    const over = buildDashboardView({
      ...input,
      metrics: { incomeThisMonth: 10000000, expenseThisMonth: 12000000 },
    });
    expect(over.progress.budget).toBe(120);
    expect(over.balance.amount).toBe("Rp -2.000.000");

    const noIncome = buildDashboardView({
      ...input,
      metrics: { incomeThisMonth: 0, expenseThisMonth: 1 },
    });
    expect(noIncome.progress.budget).toBe(100);
  });

  it("stays empty without data", () => {
    const view = buildDashboardView({
      today,
      metrics: null,
      projectsSummary: [],
      cashflowData: [],
      tasks: [],
      transactions: [],
    });
    expect(view.progress).toEqual({ tasks: 0, budget: 0, projects: 0 });
    expect(view.upcoming).toEqual({ total: 0, items: [] });
    expect(view.overdue).toEqual({ total: 0, items: [] });
  });
});
