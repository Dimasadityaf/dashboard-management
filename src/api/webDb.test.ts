import { format } from "date-fns";
import { beforeEach, describe, expect, it } from "vitest";
import * as api from "@/api/db";
import { resetWebDb } from "@/api/webDb";

const projectInput = {
  name: "Web Project",
  description: "Test project",
  startDate: "2026-12-01",
  deadline: "2026-12-31",
  status: "aktif" as const,
  totalBudget: 10000000,
  color: "#FF6B35",
};

function defined<T>(value: T | undefined): T {
  if (value === undefined) throw new Error("Expected value to be defined");
  return value;
}

describe("web localStorage adapter", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("seeds example data and matches desktop metrics", async () => {
    const [metrics, projects, cashflow, tasks, transactions] = await Promise.all([
      api.getMetrics(),
      api.getProjectsSummary(),
      api.getCashflowData(),
      api.getTasks(),
      api.getTransactions(),
    ]);

    expect(projects).toHaveLength(4);
    expect(tasks).toHaveLength(15);
    expect(transactions).toHaveLength(36);
    expect(cashflow).toHaveLength(6);
    expect(metrics).toMatchObject({ activeProjects: 2, openTasks: 8 });

    const website = projects.find((project) => project.id === "p1");
    expect(website).toMatchObject({
      progress: 33,
      budgetUsed: 4700000,
      taskTotal: 3,
      taskDone: 1,
    });

    const currentMonth = cashflow[cashflow.length - 1];
    expect(currentMonth.income).toBe(metrics.incomeThisMonth);
    expect(currentMonth.expense).toBe(metrics.expenseThisMonth);

    // Tasks ordering: open first, soonest deadline first, done last.
    expect(tasks[0].status).not.toBe("done");
    expect(tasks[tasks.length - 1].status).toBe("done");
    // Transactions ordering: newest date first, project name joined.
    expect(transactions[0].date >= transactions[transactions.length - 1].date).toBe(true);
    expect(transactions.some((row) => row.projectName === "Website Redesign")).toBe(true);
  });

  it("creates, updates, deletes and persists to localStorage", async () => {
    await api.createProject(projectInput);
    let projects = await api.getProjectsSummary();
    const created = defined(projects.find((project) => project.name === "Web Project"));

    await api.updateProject(created.id, { ...projectInput, name: "Renamed Project" });
    await api.createTask({
      title: "New task",
      description: "",
      status: "todo",
      priority: "tinggi",
      deadline: "2026-12-25",
      projectId: created.id,
    });
    await api.createTransaction({
      date: "2026-12-10",
      description: "Ads",
      amount: 500000,
      type: "pengeluaran",
      category: "Belanja",
      notes: "",
      projectId: created.id,
    });

    const tasks = await api.getTasks();
    const task = defined(tasks.find((row) => row.title === "New task"));
    expect(task.projectName).toBe("Renamed Project");

    await api.updateTask(task.id, {
      title: "Updated task",
      description: "Changed",
      status: "done",
      priority: "rendah",
      deadline: null,
      projectId: created.id,
    });
    expect((await api.getTasks()).find((row) => row.id === task.id)).toMatchObject({
      title: "Updated task",
      status: "done",
      priority: "rendah",
      deadline: null,
    });

    const tx = defined((await api.getTransactions()).find((row) => row.description === "Ads"));
    await api.updateTransaction(tx.id, {
      date: "2026-12-11",
      description: "Ads 2",
      amount: 750000,
      type: "pengeluaran",
      category: "Belanja",
      notes: "note",
      projectId: null,
    });
    const projectsAfterTx = await api.getProjectsSummary();
    expect(projectsAfterTx.find((row) => row.id === created.id)?.budgetUsed).toBe(0);

    await api.deleteTransaction(tx.id);
    await api.deleteTask(task.id);
    expect((await api.getTransactions()).some((row) => row.id === tx.id)).toBe(false);
    expect((await api.getTasks()).some((row) => row.id === task.id)).toBe(false);

    await api.deleteProject(created.id);
    projects = await api.getProjectsSummary();
    expect(projects.some((row) => row.id === created.id)).toBe(false);
    expect(projects).toHaveLength(4);
  });

  it("unlinks tasks and transactions when a project is deleted", async () => {
    await api.deleteProject("p1");
    const tasks = await api.getTasks();
    expect(tasks.some((row) => row.projectId === "p1")).toBe(false);
    const transactions = await api.getTransactions();
    expect(transactions.some((row) => row.projectId === "p1")).toBe(false);
    expect(tasks).toHaveLength(15);
    expect(transactions).toHaveLength(36);
  });

  it("updates metrics from current month transactions and reseeds corrupt storage", async () => {
    await api.createTransaction({
      date: `${format(new Date(), "yyyy-MM")}-15`,
      description: "Big expense",
      amount: 999999999,
      type: "pengeluaran",
      category: "Lainnya",
      notes: "",
      projectId: null,
    });
    const metrics = await api.getMetrics();
    expect(metrics.expenseThisMonth).toBeGreaterThan(metrics.incomeThisMonth);

    localStorage.setItem("flowspace-web-db-v1", "{not json");
    expect(await api.getProjectsSummary()).toHaveLength(4);
    resetWebDb();
    expect(await api.getTasks()).toHaveLength(15);
  });
});
