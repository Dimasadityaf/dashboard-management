import { act } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as apiDb from "@/api/db";
import { useDashboardStore } from "./dashboardStore";

vi.mock("@/api/db", () => ({
  getMetrics: vi.fn(),
  getProjectsSummary: vi.fn(),
  getCashflowData: vi.fn(),
}));

const mockMetrics = {
  activeProjects: 2,
  openTasks: 8,
  expenseThisMonth: 7450000,
  incomeThisMonth: 22000000,
  cashflowData: [
    { month: "2026-07", label: "Jul 26", income: 23000000, expense: 3250000 },
    { month: "2026-08", label: "Agt 26", income: 20000000, expense: 5400000 },
  ],
};

const mockProjectsSummary = [
  {
    id: "p1",
    name: "Website Redesign",
    deadline: "2027-05-27",
    status: "aktif" as const,
    totalBudget: 50000000,
    color: "#FF6B35",
    progress: 33,
    budgetUsed: 4700000,
    taskTotal: 3,
    taskDone: 1,
  },
];

const mockCashflowData = [
  { month: "2026-07", label: "Jul 26", income: 23000000, expense: 3250000 },
  { month: "2026-08", label: "Agt 26", income: 20000000, expense: 5400000 },
];

describe("dashboardStore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    act(() => {
      useDashboardStore.getState().reset();
    });
  });

  it("fetchAll calls three aggregate queries and populates state", async () => {
    vi.mocked(apiDb.getMetrics).mockResolvedValue(mockMetrics);
    vi.mocked(apiDb.getProjectsSummary).mockResolvedValue(mockProjectsSummary);
    vi.mocked(apiDb.getCashflowData).mockResolvedValue(mockCashflowData);

    await act(async () => {
      await useDashboardStore.getState().fetchAll();
    });

    expect(apiDb.getMetrics).toHaveBeenCalledTimes(1);
    expect(apiDb.getProjectsSummary).toHaveBeenCalledTimes(1);
    expect(apiDb.getCashflowData).toHaveBeenCalledTimes(1);

    const state = useDashboardStore.getState();
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.metrics).toEqual(mockMetrics);
    expect(state.projectsSummary).toEqual(mockProjectsSummary);
    expect(state.cashflowData).toEqual(mockCashflowData);
  });

  it("reset clears state to initial values", async () => {
    vi.mocked(apiDb.getMetrics).mockResolvedValue(mockMetrics);
    vi.mocked(apiDb.getProjectsSummary).mockResolvedValue(mockProjectsSummary);
    vi.mocked(apiDb.getCashflowData).mockResolvedValue(mockCashflowData);

    await act(async () => {
      await useDashboardStore.getState().fetchAll();
    });

    expect(useDashboardStore.getState().metrics).not.toBeNull();

    act(() => {
      useDashboardStore.getState().reset();
    });

    const state = useDashboardStore.getState();
    expect(state.metrics).toBeNull();
    expect(state.projectsSummary).toEqual([]);
    expect(state.cashflowData).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it("fetchAll sets error on failure", async () => {
    vi.mocked(apiDb.getMetrics).mockRejectedValue(new Error("DB error"));

    await act(async () => {
      await useDashboardStore.getState().fetchAll();
    });

    const state = useDashboardStore.getState();
    expect(state.loading).toBe(false);
    expect(state.error).toBe("DB error");
    expect(state.metrics).toBeNull();
  });
});
