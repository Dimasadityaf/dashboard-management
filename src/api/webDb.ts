import { addDays, addMonths, format, startOfMonth, subMonths } from "date-fns";
import type {
  CashflowPoint,
  DashboardMetrics,
  ProjectInput,
  ProjectWithStats,
  TaskInput,
  TaskPriority,
  TaskStatus,
  TaskWithProject,
  TransactionInput,
  TransactionWithProject,
} from "../features/dashboard/types";
import { getMonthLabel } from "../shared/utils/dateHelpers";

// Browser-only data layer: same API as db.ts, persisted to localStorage instead of SQLite.
const STORAGE_KEY = "flowspace-web-db-v1";

interface ProjectRow {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  deadline: string;
  status: ProjectWithStats["status"];
  totalBudget: number;
  color: string;
  createdAt: string;
  updatedAt: string;
}

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface TransactionRow {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionWithProject["type"];
  category: string;
  notes: string | null;
  projectId: string | null;
  createdAt: string;
}

interface WebData {
  projects: ProjectRow[];
  tasks: TaskRow[];
  transactions: TransactionRow[];
}

function newId(): string {
  return crypto.randomUUID();
}

function seedData(): WebData {
  const today = new Date();
  const now = today.toISOString();
  const day = (monthOffset: number, dayOffset: number) =>
    format(addDays(addMonths(startOfMonth(today), monthOffset), dayOffset), "yyyy-MM-dd");

  const project = (
    id: string,
    name: string,
    description: string,
    startDate: string,
    deadline: string,
    status: ProjectWithStats["status"],
    totalBudget: number,
    color: string,
  ): ProjectRow => ({
    id,
    name,
    description,
    startDate,
    deadline,
    status,
    totalBudget,
    color,
    createdAt: now,
    updatedAt: now,
  });

  const task = (
    id: string,
    title: string,
    description: string,
    status: TaskStatus,
    priority: TaskPriority,
    deadline: string,
    projectId: string | null,
  ): TaskRow => ({
    id,
    title,
    description,
    status,
    priority,
    deadline,
    projectId,
    createdAt: now,
    updatedAt: now,
  });

  const tx = (
    id: string,
    date: string,
    description: string,
    amount: number,
    type: TransactionWithProject["type"],
    category: string,
    projectId: string | null,
  ): TransactionRow => ({
    id,
    date,
    description,
    amount,
    type,
    category,
    notes: "",
    projectId,
    createdAt: now,
  });

  return {
    projects: [
      project(
        "p1",
        "Website Redesign",
        "Redesain website perusahaan",
        day(-5, 10),
        day(6, -5),
        "aktif",
        50000000,
        "#FF6B35",
      ),
      project(
        "p2",
        "Mobile App",
        "Aplikasi mobile internal",
        day(-4, 5),
        day(8, -10),
        "aktif",
        75000000,
        "#58A6FF",
      ),
      project(
        "p3",
        "API Integration",
        "Integrasi payment gateway",
        day(-8, 3),
        day(-1, -2),
        "selesai",
        30000000,
        "#3FB950",
      ),
      project(
        "p4",
        "Legacy Migration",
        "Migrasi sistem lama",
        day(-11, 7),
        day(-2, -3),
        "dihentikan",
        20000000,
        "#F85149",
      ),
    ],
    tasks: [
      task(
        "t1",
        "Design system setup",
        "Setup design tokens & components",
        "done",
        "tinggi",
        day(-4, 15),
        "p1",
      ),
      task(
        "t2",
        "Homepage redesign",
        "Hero, features, testimonials",
        "in-progress",
        "tinggi",
        day(2, 10),
        "p1",
      ),
      task("t3", "Dashboard UI", "Admin dashboard layout", "todo", "sedang", day(3, 5), "p1"),
      task(
        "t4",
        "Auth flow",
        "Login, register, forgot password",
        "done",
        "tinggi",
        day(2, 1),
        "p2",
      ),
      task("t5", "Push notifications", "FCM setup & templates", "todo", "sedang", day(5, 5), "p2"),
      task("t6", "Offline sync", "SQLite sync engine", "in-progress", "tinggi", day(6, 15), "p2"),
      task("t7", "Payment SDK", "Integrate Midtrans SDK", "done", "tinggi", day(-2, 15), "p3"),
      task(
        "t8",
        "Webhook handler",
        "Handle payment callbacks",
        "done",
        "sedang",
        day(-1, 15),
        "p3",
      ),
      task("t9", "Refund flow", "Process refunds via API", "done", "rendah", day(-1, 2), "p3"),
      task("t10", "Data audit", "Audit legacy database", "done", "tinggi", day(-7, 15), "p4"),
      task(
        "t11",
        "Migration scripts",
        "Write ETL scripts",
        "in-progress",
        "tinggi",
        day(-4, 15),
        "p4",
      ),
      task(
        "t12",
        "User training",
        "Train staff on new system",
        "todo",
        "sedang",
        day(-3, 15),
        "p4",
      ),
      task("t13", "Standalone task 1", "Personal admin", "done", "rendah", day(1, 1), null),
      task("t14", "Standalone task 2", "Learning React", "in-progress", "sedang", day(3, 1), null),
      task("t15", "Standalone task 3", "Portfolio update", "todo", "rendah", day(5, 1), null),
    ],
    transactions: [
      tx("tx1", day(-5, 5), "Gaji", 15000000, "pemasukan", "Gaji", null),
      tx("tx2", day(-5, 10), "Freelance Project A", 8000000, "pemasukan", "Freelance", "p1"),
      tx("tx3", day(-5, 12), "Beli domain & hosting", 500000, "pengeluaran", "Belanja", "p1"),
      tx("tx4", day(-5, 15), "Makan siang meeting", 300000, "pengeluaran", "Makanan", "p1"),
      tx("tx5", day(-5, 20), "Transport project", 450000, "pengeluaran", "Transport", "p2"),
      tx("tx6", day(-5, 25), "Beli saham", 2000000, "pengeluaran", "Lainnya", null),
      tx("tx7", day(-4, 5), "Gaji", 15000000, "pemasukan", "Gaji", null),
      tx("tx8", day(-4, 10), "Bonus project selesai", 5000000, "pemasukan", "Freelance", "p3"),
      tx("tx9", day(-4, 15), "Hadiah natal team", 1200000, "pengeluaran", "Hiburan", "p1"),
      tx("tx10", day(-4, 18), "Software license", 2500000, "pengeluaran", "Belanja", "p2"),
      tx("tx11", day(-4, 22), "Tagihan listrik", 800000, "pengeluaran", "Tagihan", null),
      tx("tx12", day(-4, 27), "Makan malam team", 900000, "pengeluaran", "Makanan", "p3"),
      tx("tx13", day(-3, 5), "Gaji", 15000000, "pemasukan", "Gaji", null),
      tx("tx14", day(-3, 8), "Freelance Project B", 12000000, "pemasukan", "Freelance", "p2"),
      tx("tx15", day(-3, 12), "Beli laptop baru", 15000000, "pengeluaran", "Belanja", null),
      tx("tx16", day(-3, 15), "Meeting klien", 400000, "pengeluaran", "Makanan", "p1"),
      tx("tx17", day(-3, 20), "Transport", 600000, "pengeluaran", "Transport", "p2"),
      tx("tx18", day(-3, 25), "Kesehatan checkup", 1500000, "pengeluaran", "Kesehatan", null),
      tx("tx19", day(-2, 5), "Gaji", 15000000, "pemasukan", "Gaji", null),
      tx("tx20", day(-2, 10), "Dividen investasi", 3000000, "pemasukan", "Investasi", null),
      tx("tx21", day(-2, 14), "Valentine dinner", 800000, "pengeluaran", "Makanan", null),
      tx("tx22", day(-2, 18), "Server hosting", 1200000, "pengeluaran", "Tagihan", "p1"),
      tx("tx23", day(-2, 22), "Beli buku", 350000, "pengeluaran", "Pendidikan", null),
      tx("tx24", day(-2, 27), "Parkir & tol", 250000, "pengeluaran", "Transport", null),
      tx("tx25", day(-1, 5), "Gaji", 15000000, "pemasukan", "Gaji", null),
      tx("tx26", day(-1, 10), "Freelance Project C", 9000000, "pemasukan", "Freelance", "p1"),
      tx("tx27", day(-1, 15), "Team building", 3000000, "pengeluaran", "Hiburan", "p2"),
      tx("tx28", day(-1, 20), "Beli monitor", 4500000, "pengeluaran", "Belanja", null),
      tx("tx29", day(-1, 25), "Tagihan internet", 500000, "pengeluaran", "Tagihan", null),
      tx("tx30", day(-1, 27), "Obat & vitamin", 600000, "pengeluaran", "Kesehatan", null),
      tx("tx31", day(0, 1), "Gaji", 15000000, "pemasukan", "Gaji", null),
      tx("tx32", day(0, 2), "Freelance urgent", 7000000, "pemasukan", "Freelance", "p3"),
      tx("tx33", day(0, 1), "Makan team", 1100000, "pengeluaran", "Makanan", "p1"),
      tx("tx34", day(0, 2), "Transport airport", 550000, "pengeluaran", "Transport", "p2"),
      tx("tx35", day(0, 1), "Subscription tools", 800000, "pengeluaran", "Tagihan", null),
      tx("tx36", day(0, 2), "Beli reksadana", 5000000, "pengeluaran", "Lainnya", null),
    ],
  };
}

function writeStorage(data: WebData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function readStorage(): WebData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<WebData>;
      if (
        Array.isArray(parsed.projects) &&
        Array.isArray(parsed.tasks) &&
        Array.isArray(parsed.transactions)
      ) {
        return {
          projects: parsed.projects,
          tasks: parsed.tasks,
          transactions: parsed.transactions,
        };
      }
    } catch {
      // Corrupt storage: fall through and reseed so the app still loads.
    }
  }
  const seeded = seedData();
  writeStorage(seeded);
  return seeded;
}

export function resetWebDb(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export async function getMetrics(): Promise<Omit<DashboardMetrics, "cashflowData">> {
  const data = readStorage();
  const currentMonth = format(new Date(), "yyyy-MM");
  const transactionsThisMonth = data.transactions.filter(
    (row) => row.date.slice(0, 7) === currentMonth,
  );
  return {
    activeProjects: data.projects.filter((row) => row.status === "aktif").length,
    openTasks: data.tasks.filter((row) => row.status !== "done").length,
    expenseThisMonth: transactionsThisMonth
      .filter((row) => row.type === "pengeluaran")
      .reduce((sum, row) => sum + row.amount, 0),
    incomeThisMonth: transactionsThisMonth
      .filter((row) => row.type === "pemasukan")
      .reduce((sum, row) => sum + row.amount, 0),
  };
}

export async function getProjectsSummary(): Promise<ProjectWithStats[]> {
  const data = readStorage();
  return data.projects
    .map((project) => {
      const projectTasks = data.tasks.filter((row) => row.projectId === project.id);
      const taskDone = projectTasks.filter((row) => row.status === "done").length;
      return {
        id: project.id,
        name: project.name,
        description: project.description ?? "",
        startDate: project.startDate,
        deadline: project.deadline,
        status: project.status,
        totalBudget: project.totalBudget,
        color: project.color,
        progress: projectTasks.length > 0 ? Math.round((100 * taskDone) / projectTasks.length) : 0,
        budgetUsed: data.transactions
          .filter((row) => row.projectId === project.id && row.type === "pengeluaran")
          .reduce((sum, row) => sum + row.amount, 0),
        taskTotal: projectTasks.length,
        taskDone,
      };
    })
    .sort((a, b) => {
      const statusDiff = Number(a.status !== "aktif") - Number(b.status !== "aktif");
      return statusDiff !== 0 ? statusDiff : a.deadline.localeCompare(b.deadline);
    });
}

export async function getCashflowData(): Promise<CashflowPoint[]> {
  const data = readStorage();
  const start = subMonths(startOfMonth(new Date()), 5);
  const points: CashflowPoint[] = [];
  for (let index = 0; index < 6; index += 1) {
    const month = format(addMonths(start, index), "yyyy-MM");
    const inMonth = data.transactions.filter((row) => row.date.slice(0, 7) === month);
    points.push({
      month,
      label: getMonthLabel(month),
      income: inMonth
        .filter((row) => row.type === "pemasukan")
        .reduce((sum, row) => sum + row.amount, 0),
      expense: inMonth
        .filter((row) => row.type === "pengeluaran")
        .reduce((sum, row) => sum + row.amount, 0),
    });
  }
  return points;
}

export async function getTasks(): Promise<TaskWithProject[]> {
  const data = readStorage();
  const projectsById = new Map(data.projects.map((row) => [row.id, row]));
  return data.tasks
    .slice()
    .sort((a, b) => {
      const doneDiff = Number(a.status === "done") - Number(b.status === "done");
      if (doneDiff !== 0) return doneDiff;
      if ((a.deadline === null) !== (b.deadline === null)) return a.deadline === null ? 1 : -1;
      if (a.deadline !== null && b.deadline !== null && a.deadline !== b.deadline) {
        return a.deadline.localeCompare(b.deadline);
      }
      return b.createdAt.localeCompare(a.createdAt);
    })
    .map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      priority: row.priority,
      deadline: row.deadline,
      projectId: row.projectId,
      projectName: row.projectId ? (projectsById.get(row.projectId)?.name ?? null) : null,
    }));
}

export async function getTransactions(): Promise<TransactionWithProject[]> {
  const data = readStorage();
  const projectsById = new Map(data.projects.map((row) => [row.id, row]));
  return data.transactions
    .slice()
    .sort((a, b) => {
      const dateDiff = b.date.localeCompare(a.date);
      return dateDiff !== 0 ? dateDiff : b.createdAt.localeCompare(a.createdAt);
    })
    .map((row) => ({
      id: row.id,
      date: row.date,
      description: row.description,
      amount: row.amount,
      type: row.type,
      category: row.category,
      notes: row.notes,
      projectId: row.projectId,
      projectName: row.projectId ? (projectsById.get(row.projectId)?.name ?? null) : null,
    }));
}

export async function createProject(input: ProjectInput): Promise<void> {
  const data = readStorage();
  const now = new Date().toISOString();
  data.projects.push({
    id: newId(),
    name: input.name,
    description: input.description || null,
    startDate: input.startDate,
    deadline: input.deadline,
    status: input.status,
    totalBudget: input.totalBudget,
    color: input.color,
    createdAt: now,
    updatedAt: now,
  });
  writeStorage(data);
}

export async function updateProject(id: string, input: ProjectInput): Promise<void> {
  const data = readStorage();
  const row = data.projects.find((project) => project.id === id);
  if (row) {
    row.name = input.name;
    row.description = input.description || null;
    row.startDate = input.startDate;
    row.deadline = input.deadline;
    row.status = input.status;
    row.totalBudget = input.totalBudget;
    row.color = input.color;
    row.updatedAt = new Date().toISOString();
    writeStorage(data);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const data = readStorage();
  for (const task of data.tasks) {
    if (task.projectId === id) task.projectId = null;
  }
  for (const transaction of data.transactions) {
    if (transaction.projectId === id) transaction.projectId = null;
  }
  data.projects = data.projects.filter((project) => project.id !== id);
  writeStorage(data);
}

export async function createTask(input: TaskInput): Promise<void> {
  const data = readStorage();
  const now = new Date().toISOString();
  data.tasks.push({
    id: newId(),
    title: input.title,
    description: input.description || null,
    status: input.status,
    priority: input.priority,
    deadline: input.deadline,
    projectId: input.projectId,
    createdAt: now,
    updatedAt: now,
  });
  writeStorage(data);
}

export async function updateTask(id: string, input: TaskInput): Promise<void> {
  const data = readStorage();
  const row = data.tasks.find((task) => task.id === id);
  if (row) {
    row.title = input.title;
    row.description = input.description || null;
    row.status = input.status;
    row.priority = input.priority;
    row.deadline = input.deadline;
    row.projectId = input.projectId;
    row.updatedAt = new Date().toISOString();
    writeStorage(data);
  }
}

export async function deleteTask(id: string): Promise<void> {
  const data = readStorage();
  data.tasks = data.tasks.filter((task) => task.id !== id);
  writeStorage(data);
}

export async function createTransaction(input: TransactionInput): Promise<void> {
  const data = readStorage();
  data.transactions.push({
    id: newId(),
    date: input.date,
    description: input.description,
    amount: input.amount,
    type: input.type,
    category: input.category,
    notes: input.notes || null,
    projectId: input.projectId,
    createdAt: new Date().toISOString(),
  });
  writeStorage(data);
}

export async function updateTransaction(id: string, input: TransactionInput): Promise<void> {
  const data = readStorage();
  const row = data.transactions.find((transaction) => transaction.id === id);
  if (row) {
    row.date = input.date;
    row.description = input.description;
    row.amount = input.amount;
    row.type = input.type;
    row.category = input.category;
    row.notes = input.notes || null;
    row.projectId = input.projectId;
    writeStorage(data);
  }
}

export async function deleteTransaction(id: string): Promise<void> {
  const data = readStorage();
  data.transactions = data.transactions.filter((transaction) => transaction.id !== id);
  writeStorage(data);
}
