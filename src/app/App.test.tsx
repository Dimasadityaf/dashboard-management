import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { addDays, format } from "date-fns";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as apiDb from "@/api/db";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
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
  getTasks: vi.fn().mockResolvedValue([
    {
      id: "t1",
      title: "Review invoice",
      description: null,
      status: "todo",
      priority: "tinggi",
      deadline: "2026-12-24",
      projectId: "p1",
      projectName: "Website Redesign",
    },
    {
      id: "t2",
      title: "Design system setup",
      description: null,
      status: "done",
      priority: "sedang",
      deadline: null,
      projectId: "p1",
      projectName: "Website Redesign",
    },
  ]),
  getTransactions: vi.fn().mockResolvedValue([
    {
      id: "tr1",
      date: "2026-12-05",
      description: "Gaji",
      amount: 22000000,
      type: "pemasukan",
      category: "Gaji",
      notes: null,
      projectId: null,
      projectName: null,
    },
    {
      id: "tr2",
      date: "2026-12-06",
      description: "Makan team",
      amount: 7450000,
      type: "pengeluaran",
      category: "Makanan",
      notes: null,
      projectId: "p1",
      projectName: "Website Redesign",
    },
  ]),
  createTask: vi.fn().mockResolvedValue(undefined),
  updateTask: vi.fn().mockResolvedValue(undefined),
  deleteTask: vi.fn().mockResolvedValue(undefined),
  createProject: vi.fn().mockResolvedValue(undefined),
  updateProject: vi.fn().mockResolvedValue(undefined),
  deleteProject: vi.fn().mockResolvedValue(undefined),
  createTransaction: vi.fn().mockResolvedValue(undefined),
  updateTransaction: vi.fn().mockResolvedValue(undefined),
  deleteTransaction: vi.fn().mockResolvedValue(undefined),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useUIStore.getState().dismissToast();
  useUIStore.setState({
    isCollapsed: false,
    profileName: "Alex Rivera",
    profilePlan: "Pro Member",
  });
  useDashboardStore.getState().reset();
  window.history.pushState({}, "", "/");
});

describe("App", () => {
  it("renders the Dashboard with live data sections", async () => {
    render(<App />);

    expect(
      await screen.findByRole("heading", { name: "Good morning, Alex!" }, { timeout: 10000 }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole(
        "progressbar",
        { name: "Progress Website Redesign" },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();

    expect(screen.getByText("Active Projects")).toBeInTheDocument();
    expect(screen.getByText("Today's Tasks")).toBeInTheDocument();
    expect(screen.getByText("Financial Health")).toBeInTheDocument();
    expect(screen.getByText("Current Projects")).toBeInTheDocument();
    expect(screen.getByText("Cashflow & Budgeting")).toBeInTheDocument();
    expect(screen.getByText("Your To-Do List")).toBeInTheDocument();
    expect(screen.getByText("Upcoming Deadlines")).toBeInTheDocument();
    expect(screen.getByText("Financial Budget Meter")).toBeInTheDocument();
    expect(screen.getAllByText(/Rp 22\.000\.000/).length).toBeGreaterThan(0);
  }, 15000);

  it("toggles a to-do item by updating the task in the database", async () => {
    render(<App />);
    const checkbox = await screen.findByRole(
      "checkbox",
      { name: "Review invoice" },
      { timeout: 10000 },
    );
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);

    expect(apiDb.updateTask).toHaveBeenCalledWith(
      "t1",
      expect.objectContaining({ status: "done" }),
    );
  }, 15000);

  it("renders the Projects page with CRUD controls", async () => {
    window.history.pushState({}, "", "/projects");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Projects" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /new project/i })).toBeInTheDocument();
    expect(await screen.findByText("Website Redesign")).toBeInTheDocument();
  });

  it("renders the Finances page", async () => {
    window.history.pushState({}, "", "/finance");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Finances" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /new transaction/i })).toBeInTheDocument();
  });

  it("renders the Tasks page", async () => {
    window.history.pushState({}, "", "/todos");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Tasks & To-Do" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /new task/i })).toBeInTheDocument();
  });

  it("searches live data from the TopBar and opens the matching page", async () => {
    render(<App />);
    const search = await screen.findByRole("searchbox", { name: "Search" });
    fireEvent.change(search, { target: { value: "invoice" } });

    const result = await screen.findByRole("link", { name: /Review invoice/ });
    expect(result).toHaveAttribute("href", "/todos");
    expect(screen.queryByRole("link", { name: /^Website Redesign/ })).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: "website" } });
    expect(await screen.findByRole("link", { name: /^Website Redesign/ })).toHaveAttribute(
      "href",
      "/projects",
    );

    fireEvent.change(search, { target: { value: "Gaji" } });
    expect(await screen.findByRole("link", { name: /Gaji/ })).toHaveAttribute("href", "/finance");

    fireEvent.change(search, { target: { value: "invoice" } });
    fireEvent.click(await screen.findByRole("link", { name: /Review invoice/ }));
    expect(await screen.findByRole("heading", { name: "Tasks & To-Do" })).toBeInTheDocument();
  }, 15000);

  it("focuses the TopBar search with '/' and clears results with Escape", async () => {
    render(<App />);
    const search = await screen.findByRole("searchbox", { name: "Search" });

    fireEvent.keyDown(window, { key: "/" });
    expect(search).toHaveFocus();

    fireEvent.change(search, { target: { value: "invoice" } });
    expect(await screen.findByRole("link", { name: /Review invoice/ })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(search).toHaveValue("");
    expect(screen.queryByRole("link", { name: /Review invoice/ })).not.toBeInTheDocument();
  }, 15000);

  it("shows deadline and over-budget alerts in the notification menu", async () => {
    const soon = format(addDays(new Date(), 2), "yyyy-MM-dd");
    vi.mocked(apiDb.getMetrics).mockResolvedValueOnce({
      activeProjects: 2,
      openTasks: 8,
      expenseThisMonth: 30000000,
      incomeThisMonth: 22000000,
    });
    vi.mocked(apiDb.getTasks).mockResolvedValueOnce([
      {
        id: "t1",
        title: "Review invoice",
        description: null,
        status: "todo",
        priority: "tinggi",
        deadline: soon,
        projectId: "p1",
        projectName: "Website Redesign",
      },
    ]);

    render(<App />);
    await screen.findByRole("heading", { name: "Good morning, Alex!" }, { timeout: 10000 });

    fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(await screen.findByRole("menuitem", { name: /Review invoice/ })).toBeInTheDocument();
    const overBudget = screen.getByRole("menuitem", { name: /Over budget this month/ });
    expect(overBudget).toHaveTextContent("Rp 8.000.000");

    fireEvent.click(overBudget);
    expect(await screen.findByRole("heading", { name: "Finances" })).toBeInTheDocument();
  }, 15000);

  it("shows a data error on other pages when loading fails", async () => {
    vi.mocked(apiDb.getMetrics).mockRejectedValueOnce(new Error("DB offline"));
    window.history.pushState({}, "", "/projects");
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Failed to load data: DB offline");
  }, 15000);

  it("shows a loading state until the first fetch finishes", async () => {
    let resolveProjects: (value: Awaited<ReturnType<typeof apiDb.getProjectsSummary>>) => void =
      () => {};
    vi.mocked(apiDb.getProjectsSummary).mockReturnValueOnce(
      new Promise((resolve) => {
        resolveProjects = resolve;
      }),
    );
    window.history.pushState({}, "", "/projects");
    render(<App />);

    expect(await screen.findByText("Loading data...")).toBeInTheDocument();

    await act(async () => {
      resolveProjects([]);
    });

    await waitFor(() => {
      expect(screen.queryByText("Loading data...")).not.toBeInTheDocument();
    });
  }, 15000);

  it("creates a project from the form and shows a toast", async () => {
    window.history.pushState({}, "", "/projects");
    render(<App />);
    await screen.findByRole("heading", { name: "Projects" });

    fireEvent.click(screen.getByRole("button", { name: /new project/i }));
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "New Launch" } });
    fireEvent.change(screen.getByLabelText("Deadline"), { target: { value: "2027-02-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Project" }));

    expect(await screen.findByText("Project created.")).toBeInTheDocument();
    expect(apiDb.createProject).toHaveBeenCalledWith(
      expect.objectContaining({ name: "New Launch", deadline: "2027-02-01" }),
    );
  }, 15000);

  it("renders Sidebar with active item and toggles collapse state", async () => {
    render(<App />);
    await screen.findByRole("heading", { name: "Good morning, Alex!" });

    for (const label of [
      "Dashboard",
      "Projects",
      "Finances",
      "Tasks & To-Do",
      "Analytics",
      "Settings",
    ]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");

    const sidebar = screen.getByRole("complementary");
    expect(sidebar).toHaveClass("w-[280px]");

    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));

    expect(useUIStore.getState().isCollapsed).toBe(true);
    expect(sidebar).toHaveClass("w-[72px]");
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});
