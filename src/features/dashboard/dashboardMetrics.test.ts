import { format } from "date-fns";
import { describe, expect, it } from "vitest";
import { buildDashboardView } from "./dashboardMetrics";

const todayKey = format(new Date(), "yyyy-MM-dd");

const metrics = {
  activeProjects: 1,
  openTasks: 2,
  expenseThisMonth: 4000000,
  incomeThisMonth: 10000000,
};

const projectsSummary = [
  {
    id: "p1",
    name: "Website Redesign",
    description: "",
    startDate: "2026-01-01",
    deadline: todayKey,
    status: "aktif" as const,
    totalBudget: 50000000,
    color: "#FF6B35",
    progress: 50,
    budgetUsed: 4000000,
    taskTotal: 2,
    taskDone: 1,
  },
];

const cashflowData = [
  { month: "2026-11", label: "Nov 26", income: 8000000, expense: 10000000 },
  { month: "2026-12", label: "Des 26", income: 10000000, expense: 4000000 },
];

const tasks = [
  {
    id: "t1",
    title: "Homepage redesign",
    description: null,
    status: "todo" as const,
    priority: "tinggi" as const,
    deadline: todayKey,
    projectId: "p1",
    projectName: "Website Redesign",
  },
  {
    id: "t2",
    title: "Design system setup",
    description: null,
    status: "done" as const,
    priority: "sedang" as const,
    deadline: null,
    projectId: "p1",
    projectName: "Website Redesign",
  },
];

const transactions = [
  {
    id: "tr1",
    date: `${format(new Date(), "yyyy-MM")}-05`,
    description: "Makan team",
    amount: 3000000,
    type: "pengeluaran" as const,
    category: "Makanan",
    notes: null,
    projectId: "p1",
    projectName: "Website Redesign",
  },
  {
    id: "tr2",
    date: `${format(new Date(), "yyyy-MM")}-06`,
    description: "Transport",
    amount: 1000000,
    type: "pengeluaran" as const,
    category: "Transport",
    notes: null,
    projectId: null,
    projectName: null,
  },
];

describe("buildDashboardView", () => {
  it("derives summary metrics from live data", () => {
    const view = buildDashboardView({
      metrics,
      projectsSummary,
      cashflowData,
      tasks,
      transactions,
    });

    expect(view.summary.activeProjects.count).toBe(1);
    expect(view.summary.activeProjects.percent).toBe(50);
    expect(view.summary.todayTasks.done).toBe(1);
    expect(view.summary.todayTasks.total).toBe(2);
    expect(view.summary.todayTasks.percent).toBe(50);
    expect(view.summary.todayTasks.urgentText).toBe("1 pending urgent");
    expect(view.summary.financialHealth.value).toBe("Rp 6.000.000");
    expect(view.summary.financialHealth.change).toBe("+400.0%");
    expect(view.summary.financialHealth.sparkline).toEqual([-2000000, 6000000]);
  });

  it("derives projects, cashflow, budget, and todos", () => {
    const view = buildDashboardView({
      metrics,
      projectsSummary,
      cashflowData,
      tasks,
      transactions,
    });

    expect(view.projects).toHaveLength(1);
    expect(view.projects[0].milestone).toBe("Homepage redesign");
    expect(view.cashflow.map((point) => point.month)).toEqual(["Nov", "Dec"]);

    expect(view.financeBudget.percent).toBe(40);
    expect(view.financeBudget.transactions[0].amount).toMatch(/^[-+]Rp /);

    expect(view.budget.percent).toBe(40);
    expect(view.budget.status).toBe("On Track");
    expect(view.budget.categories).toEqual([
      { label: "Makanan", amount: "Rp 3.000.000" },
      { label: "Transport", amount: "Rp 1.000.000" },
      { label: "Remaining", amount: "Rp 6.000.000" },
    ]);

    expect(view.todos).toEqual([
      {
        id: "t1",
        title: "Homepage redesign",
        done: false,
        category: { label: "Website Redesign", tone: "project" },
        tag: { label: "High Priority", tone: "priority" },
      },
      {
        id: "t2",
        title: "Design system setup",
        done: true,
        category: { label: "Website Redesign", tone: "project" },
        tag: { label: "Done", tone: "neutral" },
      },
    ]);
    expect(view.calendarEventDates).toContain(todayKey);
  });

  it("keeps open tasks without a deadline (quick-add) at the top of the to-do list", () => {
    const view = buildDashboardView({
      metrics,
      projectsSummary,
      cashflowData,
      tasks: [
        ...tasks,
        {
          id: "quick",
          title: "Quick added task",
          description: null,
          status: "todo" as const,
          priority: "sedang" as const,
          deadline: null,
          projectId: null,
          projectName: null,
        },
      ],
      transactions,
    });

    expect(view.todos.map((todo) => todo.title)).toEqual([
      "Quick added task",
      "Homepage redesign",
      "Design system setup",
    ]);
  });

  it("flags over budget when expenses exceed income", () => {
    const view = buildDashboardView({
      metrics: { ...metrics, expenseThisMonth: 12000000 },
      projectsSummary,
      cashflowData,
      tasks,
      transactions,
    });

    expect(view.budget.status).toBe("Over Budget");
    expect(view.budget.percent).toBe(100);
    expect(view.budget.categories[view.budget.categories.length - 1]).toEqual({
      label: "Remaining",
      amount: "Rp -2.000.000",
    });
  });
});
