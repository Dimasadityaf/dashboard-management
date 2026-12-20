import { describe, expect, it } from "vitest";
import { buildNotifications } from "./notifications";
import type { ProjectWithStats, TaskWithProject } from "./types";

const today = new Date(2026, 11, 20);

const baseProject: ProjectWithStats = {
  id: "p1",
  name: "Website Redesign",
  description: "",
  startDate: "2026-11-01",
  deadline: "2026-12-22",
  status: "aktif",
  totalBudget: 50000000,
  color: "#FF6B35",
  progress: 50,
  budgetUsed: 1000000,
  taskTotal: 1,
  taskDone: 0,
};

function task(overrides: Partial<TaskWithProject>): TaskWithProject {
  return {
    id: "t1",
    title: "Task",
    description: null,
    status: "todo",
    priority: "sedang",
    deadline: null,
    projectId: null,
    projectName: null,
    ...overrides,
  };
}

describe("buildNotifications", () => {
  it("lists upcoming/overdue deadlines sorted by urgency and ignores done or far tasks", () => {
    const notifications = buildNotifications({
      today,
      metrics: { incomeThisMonth: 10000000, expenseThisMonth: 4000000 },
      projectsSummary: [
        baseProject,
        {
          ...baseProject,
          id: "p2",
          name: "Done project",
          status: "selesai",
          deadline: "2026-12-21",
        },
        { ...baseProject, id: "p3", name: "Far project", deadline: "2027-02-01" },
      ],
      tasks: [
        task({
          id: "soon",
          title: "Soon task",
          deadline: "2026-12-24",
          projectName: "Website Redesign",
        }),
        task({ id: "overdue", title: "Overdue task", deadline: "2026-12-18" }),
        task({ id: "far", title: "Far task", deadline: "2027-01-10" }),
        task({ id: "done", title: "Done task", deadline: "2026-12-21", status: "done" }),
        task({ id: "none", title: "No deadline" }),
      ],
    });

    expect(notifications.map((item) => item.title)).toEqual([
      "Overdue task",
      "Project: Website Redesign",
      "Soon task",
    ]);
    expect(notifications[0].detail).toContain("Overdue by 2 days");
    expect(notifications[0].tone).toBe("danger");
    expect(notifications[1].detail).toContain("Due in 2 days");
    expect(notifications[2].detail).toContain("Due in 4 days");
    expect(notifications[2].to).toBe("/todos");
  });

  it("adds an over-budget notification only when expenses exceed income", () => {
    const onBudget = buildNotifications({
      today,
      metrics: { incomeThisMonth: 10000000, expenseThisMonth: 10000000 },
      projectsSummary: [],
      tasks: [],
    });
    expect(onBudget).toEqual([]);

    const overBudget = buildNotifications({
      today,
      metrics: { incomeThisMonth: 5000000, expenseThisMonth: 8000000 },
      projectsSummary: [],
      tasks: [],
    });
    expect(overBudget).toHaveLength(1);
    expect(overBudget[0]).toMatchObject({
      id: "over-budget",
      title: "Over budget this month",
      to: "/finance",
      tone: "danger",
    });
    expect(overBudget[0].detail).toContain("Rp 3.000.000");
  });
});
