import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { addDays, format, subDays } from "date-fns";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as apiDb from "@/api/db";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import App from "./App";

const { nextDay } = vi.hoisted(() => ({
  nextDay: new Date(Date.now() + 86400000).toLocaleDateString("sv-SE"),
}));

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
      deadline: nextDay,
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

const GREETING = { name: /^Selamat (pagi|siang|sore|malam), Alex!$/ };

describe("App", () => {
  it("renders the Dashboard with live data sections", async () => {
    render(<App />);

    expect(await screen.findByRole("heading", GREETING, { timeout: 10000 })).toBeInTheDocument();
    expect(await screen.findByText("Berikutnya: Review invoice")).toBeInTheDocument();

    for (const name of [
      "Ringkasan",
      "Arus kas",
      "Progres",
      "Tenggat berikutnya",
      "Perlu dikejar (0)",
      "Proyek berjalan",
      "Transaksi terakhir",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
    expect(screen.getByRole("img", { name: "Tugas 50%, Anggaran 34%, Proyek 33%" })).toBeVisible();
    expect(screen.getByText("Rp 14.550.000")).toBeInTheDocument();
    expect(screen.getByText("Tidak ada tugas yang terlambat.")).toBeInTheDocument();
  }, 15000);

  it("completes an upcoming task and can undo it from the toast", async () => {
    render(<App />);
    fireEvent.click(
      await screen.findByRole("checkbox", { name: "Review invoice" }, { timeout: 10000 }),
    );
    expect(apiDb.updateTask).toHaveBeenCalledWith(
      "t1",
      expect.objectContaining({ status: "done" }),
    );

    fireEvent.click(await screen.findByRole("button", { name: "Urungkan" }));
    await waitFor(() =>
      expect(apiDb.updateTask).toHaveBeenLastCalledWith(
        "t1",
        expect.objectContaining({ status: "todo" }),
      ),
    );
  }, 15000);

  it("completes an overdue task from its card", async () => {
    vi.mocked(apiDb.getTasks).mockResolvedValueOnce([
      {
        id: "late",
        title: "Migration scripts",
        description: null,
        status: "in-progress",
        priority: "sedang",
        deadline: format(subDays(new Date(), 3), "yyyy-MM-dd"),
        projectId: null,
        projectName: null,
      },
    ]);
    render(<App />);

    expect(await screen.findByText("Terlambat 3 hari", {}, { timeout: 10000 })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Selesai: Migration scripts" }));
    expect(apiDb.updateTask).toHaveBeenCalledWith(
      "late",
      expect.objectContaining({ status: "done" }),
    );
  }, 15000);

  it("adds a task from the dashed card, due today by default", async () => {
    render(<App />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Tambah tugas" }, { timeout: 10000 }),
    );

    const title = screen.getByRole("textbox", { name: "Judul tugas" });
    expect(title).toHaveFocus();
    fireEvent.change(title, { target: { value: "  Kirim laporan " } });
    fireEvent.change(screen.getByRole("combobox", { name: "Prioritas" }), {
      target: { value: "tinggi" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Simpan tugas" }));

    expect(await screen.findByText("Tugas ditambahkan.")).toBeInTheDocument();
    expect(apiDb.createTask).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Kirim laporan",
        priority: "tinggi",
        deadline: format(new Date(), "yyyy-MM-dd"),
      }),
    );
    expect(screen.getByRole("button", { name: "Tambah tugas" })).toBeInTheDocument();
  }, 15000);

  it("keeps the typed task when saving fails", async () => {
    vi.mocked(apiDb.createTask).mockRejectedValueOnce(new Error("DB offline"));
    render(<App />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Tambah tugas" }, { timeout: 10000 }),
    );
    const title = screen.getByRole("textbox", { name: "Judul tugas" });
    fireEvent.change(title, { target: { value: "Kirim laporan" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan tugas" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("DB offline");
    expect(title).toHaveValue("Kirim laporan");
  }, 15000);

  it("renders the Projects page with CRUD controls", async () => {
    window.history.pushState({}, "", "/projects");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Proyek" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Proyek baru" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Website Redesign" })).toBeInTheDocument();
  });

  it("renders the Finances page", async () => {
    window.history.pushState({}, "", "/finance");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Keuangan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Transaksi baru" })).toBeInTheDocument();
  });

  it("renders the Tasks page", async () => {
    window.history.pushState({}, "", "/todos");
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Tugas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tugas baru" })).toBeInTheDocument();
  });

  it("searches live data from the TopBar and opens the matching page", async () => {
    render(<App />);
    await screen.findByText("Berikutnya: Review invoice", {}, { timeout: 10000 });
    fireEvent.click(screen.getByRole("button", { name: "Cari" }));
    const search = screen.getByRole("searchbox");
    const results = () => within(screen.getByRole("list", { name: "Hasil pencarian" }));

    fireEvent.change(search, { target: { value: "website" } });
    expect(results().getByRole("link", { name: /^Website Redesign/ })).toHaveAttribute(
      "href",
      "/projects",
    );

    fireEvent.change(search, { target: { value: "Gaji" } });
    expect(results().getByRole("link", { name: /Gaji/ })).toHaveAttribute("href", "/finance");

    fireEvent.change(search, { target: { value: "tidak ada" } });
    expect(screen.getByText('Tidak ada hasil untuk "tidak ada".')).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "invoice" } });
    fireEvent.click(results().getByRole("link", { name: /Review invoice/ }));
    expect(await screen.findByRole("heading", { name: "Tugas" })).toBeInTheDocument();
  }, 15000);

  it("opens search with '/' and closes it with Escape", async () => {
    render(<App />);
    await screen.findByRole("heading", GREETING, { timeout: 10000 });

    fireEvent.keyDown(window, { key: "/" });
    expect(screen.getByRole("searchbox")).toHaveFocus();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
  }, 15000);

  it("shows deadline and over-budget alerts in the notification menu", async () => {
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
        deadline: format(addDays(new Date(), 2), "yyyy-MM-dd"),
        projectId: "p1",
        projectName: "Website Redesign",
      },
    ]);

    render(<App />);
    await screen.findByText("Berikutnya: Review invoice", {}, { timeout: 10000 });

    fireEvent.click(screen.getByRole("button", { name: "Notifikasi" }));
    expect(await screen.findByRole("menuitem", { name: /Review invoice/ })).toBeInTheDocument();
    const overBudget = screen.getByRole("menuitem", { name: /Pengeluaran melebihi pemasukan/ });
    expect(overBudget).toHaveTextContent("Rp 8.000.000");

    fireEvent.click(overBudget);
    expect(await screen.findByRole("heading", { name: "Keuangan" })).toBeInTheDocument();
  }, 15000);

  it("shows a data error on other pages when loading fails", async () => {
    vi.mocked(apiDb.getMetrics).mockRejectedValueOnce(new Error("DB offline"));
    window.history.pushState({}, "", "/projects");
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Data gagal dimuat: DB offline");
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

    expect(await screen.findByText("Memuat data...")).toBeInTheDocument();

    await act(async () => {
      resolveProjects([]);
    });

    await waitFor(() => {
      expect(screen.queryByText("Memuat data...")).not.toBeInTheDocument();
    });
  }, 15000);

  it("creates a project from the form and shows a toast", async () => {
    window.history.pushState({}, "", "/projects");
    render(<App />);
    await screen.findByRole("heading", { name: "Proyek" });

    fireEvent.click(screen.getByRole("button", { name: "Proyek baru" }));
    fireEvent.change(screen.getByLabelText("Nama"), { target: { value: "New Launch" } });
    fireEvent.change(screen.getByLabelText("Tenggat"), { target: { value: "2027-02-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Buat proyek" }));

    expect(await screen.findByText("Proyek dibuat.")).toBeInTheDocument();
    expect(apiDb.createProject).toHaveBeenCalledWith(
      expect.objectContaining({ name: "New Launch", deadline: "2027-02-01" }),
    );
  }, 15000);

  it("renders Sidebar with active item and toggles collapse state", async () => {
    render(<App />);
    await screen.findByRole("heading", GREETING);

    const sidebar = screen.getByRole("complementary");
    for (const label of ["Dashboard", "Proyek", "Keuangan", "Tugas", "Analitik", "Pengaturan"]) {
      expect(within(sidebar).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");
    expect(await within(sidebar).findByRole("link", { name: "Website Redesign" })).toBeVisible();
    expect(sidebar).toHaveClass("w-[200px]");

    fireEvent.click(screen.getByRole("button", { name: "Ciutkan sidebar" }));

    expect(useUIStore.getState().isCollapsed).toBe(true);
    expect(sidebar).toHaveClass("w-[72px]");
    expect(screen.getByRole("button", { name: "Lebarkan sidebar" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
});
