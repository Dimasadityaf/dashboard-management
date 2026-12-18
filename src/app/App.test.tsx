import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as apiDb from "@/api/db";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import App from "./App";

vi.mock("@/api/db", () => ({
  getMetrics: vi.fn().mockResolvedValue({
    activeProjects: 2,
    openTasks: 8,
    expenseThisMonth: 7450000,
    incomeThisMonth: 22000000,
  }),
  getProjectsSummary: vi.fn().mockResolvedValue([
    {
      id: "p1",
      name: "Website Redesign",
      deadline: "2027-05-27",
      status: "aktif",
      totalBudget: 50000000,
      color: "#FF6B35",
      progress: 33,
      budgetUsed: 4700000,
      taskTotal: 3,
      taskDone: 1,
    },
  ]),
  getCashflowData: vi.fn().mockResolvedValue([
    { month: "2026-11", label: "Nov 26", income: 20000000, expense: 5000000 },
    { month: "2026-12", label: "Des 26", income: 22000000, expense: 7450000 },
  ]),
}));

afterEach(() => {
  cleanup();
  useUIStore.setState({ isCollapsed: false });
  window.history.pushState({}, "", "/");
});

describe("App", () => {
  it("renders the Dashboard with metrics, projects, and chart", async () => {
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Dashboard" }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(apiDb.getMetrics).toHaveBeenCalled();

    expect(screen.getByText("Total Proyek Aktif")).toBeInTheDocument();
    expect(screen.getByText("Rp 7.450.000")).toBeInTheDocument();
    expect(screen.getByText("Rp 22.000.000")).toBeInTheDocument();
    expect(await screen.findByText("Website Redesign")).toBeInTheDocument();
    expect(screen.getByText("Arus Kas 6 Bulan")).toBeInTheDocument();
  });

  it("renders the placeholder page on /projects", async () => {
    window.history.pushState({}, "", "/projects");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Proyek" })).toBeInTheDocument();
    expect(screen.getByText(/segera hadir/i)).toBeInTheDocument();
  });

  it("renders Sidebar with active item and toggles collapse state", async () => {
    render(<App />);
    await screen.findByRole("heading", { name: "Dashboard" });

    for (const label of ["Dashboard", "Proyek", "Keuangan", "To-Do", "Pengaturan"]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");

    const sidebar = screen.getByRole("complementary");
    expect(sidebar).toHaveClass("w-[280px]");

    fireEvent.click(screen.getByRole("button", { name: "Tutup sidebar" }));

    expect(useUIStore.getState().isCollapsed).toBe(true);
    expect(sidebar).toHaveClass("w-[72px]");
    expect(screen.getByRole("button", { name: "Buka sidebar" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});
