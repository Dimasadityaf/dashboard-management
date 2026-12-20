# FlowSpace Desktop - Technical Specification (v1.0)

> Source: PRD.md + CONTEXT.md | Scope: **semua halaman** (Dashboard, Projects, Finances, Tasks & To-Do, Analytics, Settings)
> Status: terimplementasi dan terverifikasi (20 tes lolos, build installer `FlowSpace_0.1.0`).

---

## 1. Final Folder Structure

```
src/
├── app/
│   ├── main.tsx                 # Entry point
│   ├── App.tsx                  # BrowserRouter + Providers
│   ├── routes.tsx               # Sidebar + 6 route lazy-loaded
│   ├── providers.tsx            # fetchAll() saat mount
│   └── App.test.tsx
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── Sidebar.tsx           # 6 nav item, collapse 280/72px, profil
│   │   │   ├── TopBar.tsx            # sapaan, tanggal, search (dekoratif), Bell, Calendar, Create Now
│   │   │   ├── MetricCard.tsx        # kartu pembungkus (title + children)
│   │   │   ├── SummaryMetrics.tsx    # 3 kartu ringkasan + Sparkline
│   │   │   ├── ProgressRing.tsx      # SVG ring
│   │   │   ├── ProjectCard.tsx       # nama, progress, milestone, due
│   │   │   ├── ProjectCardList.tsx   # maks 3 proyek aktif
│   │   │   ├── CashflowChart.tsx     # AreaChart 6 bulan + Finance budget panel
│   │   │   ├── TodoList.tsx          # filter, checkbox, quick add
│   │   │   ├── UpcomingDeadlines.tsx # kalender bulan berjalan
│   │   │   └── BudgetMeter.tsx       # expenses/income + kategori
│   │   ├── hooks/
│   │   │   ├── useDashboardMetrics.ts
│   │   │   └── useProjectsSummary.ts
│   │   ├── store/
│   │   │   ├── dashboardStore.ts (+ dashboardStore.test.ts)
│   │   │   └── uiStore.ts
│   │   ├── dashboardMetrics.ts (+ dashboardMetrics.test.ts)  # buildDashboardView
│   │   ├── DashboardPage.tsx
│   │   └── types.ts
│   ├── projects/ProjectsPage.tsx
│   ├── finance/FinancePage.tsx
│   ├── tasks/TasksPage.tsx
│   ├── analytics/AnalyticsPage.tsx
│   └── settings/SettingsPage.tsx
├── shared/
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   └── formStyles.ts        # inputClass, selectClass, labelClass, pageContainerClass
│   ├── utils/
│   │   ├── formatRupiah.ts (+ test)
│   │   └── dateHelpers.ts (+ test)  # formatDate, getMonthLabel (locale id)
│   ├── types/
│   │   ├── common.ts            # Id, Timestamp, UUID
│   │   └── enums.ts             # ProjectStatus, TaskStatus, TransactionType
│   └── constants/
│       ├── categories.ts        # kategori income/expense
│       └── colors.ts            # palette warna proyek
├── db/
│   ├── migrations/
│   │   ├── 001_init.sql
│   │   ├── 002_add_indexes.sql
│   │   └── 003_seed.sql
│   ├── connection.ts            # Database.load('sqlite:flowspace.db') (cache)
│   └── queries/
│       ├── projects.ts          # projectQueries
│       ├── tasks.ts             # taskQueries
│       └── transactions.ts      # transactionQueries
└── api/
    └── db.ts                    # wrapper tauri-plugin-sql (baca + CRUD)
```

**Catatan:**
- `PlaceholderPage.tsx` dan `dashboardData.ts` (mock) sudah dihapus.
- `api/db.ts` memakai `tauri-plugin-sql` langsung, bukan `invoke`.
- Form memakai controlled React state + validasi manual (tidak ada React Hook Form/Zod).

---

## 2. Database Schema & Migrations

### 2.1 Tables (`001_init.sql`)
Sama dengan PRD: `projects`, `tasks`, `transactions` (uang `INTEGER` Rupiah; FK `project_id` `ON DELETE SET NULL`).

### 2.2 Indexes (`002_add_indexes.sql`)
```sql
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_deadline ON tasks(deadline);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_project_id ON transactions(project_id);
CREATE INDEX idx_transactions_type_date ON transactions(type, date);
```

### 2.3 Seed (`003_seed.sql`) — runs ONCE via migration
- 4 proyek: Website Redesign (aktif), Mobile App (aktif), API Integration (selesai), Legacy Migration (dihentikan); tanggal relatif `date('now', ...)`.
- 15 tugas (`t1`–`t15`), tersebar di proyek dan 3 tugas personal.
- 36 transaksi (`tx1`–`tx36`), 6 bulan (5 bulan lalu s/d bulan berjalan), kolom `(id, date, description, amount, type, category, notes, project_id)`; transaksi bulan berjalan hanya offset `+1`/`+2 days`.
- File lengkap ada di `src/db/migrations/003_seed.sql`.
- Dicatat oleh plugin di tabel `_sqlx_migrations` (bukan tabel buatan sendiri).

---

## 3. Komponen

### 3.1 Sidebar
| Aspect | Detail |
|--------|--------|
| **Props** | `isCollapsed: boolean`, `onToggle: () => void`, `activeRoute: string` |
| **State** | `isCollapsed` di `useUIStore` (Zustand + persist key `flowspace-ui`) |
| **Width** | Terbuka **280px**, menciut **72px** (ikon saja) |
| **Nav items** | Dashboard `/`, Projects `/projects`, Finances `/finance`, Tasks & To-Do `/todos`, Analytics `/analytics`, Settings `/settings` |
| **Footer** | Profil dari `useUIStore` (`profileName`, `profilePlan`) + link Settings |

### 3.2 TopBar & SummaryMetrics
- `TopBar`: sapaan "Good morning, {firstName}!", tanggal `EEEE, MMM d, yyyy`, search box (dekoratif), ikon Bell → `/todos`, ikon Calendar → `/`, tombol **Create Now** (dropdown ke New Project / New Transaction / New Task).
- `MetricCard` props: `title: string`, `children: ReactNode`.
- `SummaryMetrics` props: `data: SummaryData` berisi 3 kartu:
  1. **Active Projects** — count proyek aktif, `{n} upcoming milestones` (tugas belum selesai dengan deadline ≥ hari ini), ProgressRing rata-rata progress.
  2. **Today's Tasks** — `done / total` tugas, `{n} pending urgent` (prioritas `tinggi` belum selesai), ProgressRing `%` selesai.
  3. **Financial Health** — net bulan ini (`formatRupiah`), perubahan % vs bulan lalu, Sparkline net 6 bulan, Income & Expenses bulan ini.

### 3.3 ProjectCard & ProjectCardList
| Aspect | Detail |
|--------|--------|
| **Props** | `ProjectCard`: `project: DashboardProject` (`id`, `name`, `progress`, `milestone`, `due`) |
| **ProjectCardList** | props `projects: DashboardProject[]`, render maksimal 3 proyek aktif, state kosong "No active projects yet..." |
| **Milestone** | judul tugas terbuka terdekat proyek tersebut |
| **Due** | deadline proyek terformat `MMM d` |

### 3.4 CashflowChart
| Aspect | Detail |
|--------|--------|
| **Props** | `cashflow: ChartPoint[]`, `financeBudget: FinanceBudget` |
| **Chart** | Recharts `AreaChart`: income `#ff5a2a`, expenses `#b83a1d` |
| **X-Axis** | label bulan English 3 huruf (`Jul`…`Dec`) dari `point.month` di view model |
| **Tooltip** | custom: bulan, Income & Expenses format Rupiah |
| **Panel kanan** | Finance budget: net bulan ini, perubahan %, progress bar expense/income, 3 transaksi terbaru ("View all on Finances") |
| **Dipakai di** | Dashboard dan Analytics |

### 3.5 TodoList, UpcomingDeadlines, BudgetMeter
| Komponen | Props | Detail |
|---|---|---|
| `TodoList` | `todos`, `onToggle(id, done)`, `onAdd(title, priority)` | filter All / High Priority / Projects / Personal; tampil maks 5 baris; checkbox; quick add + select prioritas Low/Medium/High |
| `UpcomingDeadlines` | `eventDays?: number[]` | kalender bulan berjalan (Minggu–Sabtu), hari event bergaris bawah, klik memilih tanggal |
| `BudgetMeter` | `budget: BudgetSummary` | Monthly Expenses / Income, progress bar, persen, status On Track/Over Budget, top 3 kategori + Remaining |

### 3.6 Types (`features/dashboard/types.ts`)

```typescript
export interface ProjectWithStats {
  id: string;
  name: string;
  description: string;
  startDate: string;
  deadline: string;
  status: 'aktif' | 'selesai' | 'dihentikan';
  totalBudget: number;
  color: string;
  progress: number;           // 0-100
  budgetUsed: number;         // sum linked pengeluaran
  taskTotal: number;
  taskDone: number;
}

export interface CashflowPoint {
  month: string;              // "2026-11"
  label: string;              // "Nov 26" (getMonthLabel, locale id)
  income: number;
  expense: number;
}

export interface DashboardMetrics {
  activeProjects: number;
  openTasks: number;
  expenseThisMonth: number;
  incomeThisMonth: number;
  cashflowData: CashflowPoint[];
}

export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'tinggi' | 'sedang' | 'rendah';

export interface TaskWithProject {
  id: string; title: string; description: string | null;
  status: TaskStatus; priority: TaskPriority;
  deadline: string | null; projectId: string | null; projectName: string | null;
}

export interface TransactionWithProject {
  id: string; date: string; description: string; amount: number;
  type: 'pemasukan' | 'pengeluaran'; category: string; notes: string | null;
  projectId: string | null; projectName: string | null;
}

export interface ProjectInput { name: string; description: string; startDate: string; deadline: string; status: ProjectWithStats['status']; totalBudget: number; color: string; }
export interface TaskInput { title: string; description: string; status: TaskStatus; priority: TaskPriority; deadline: string | null; projectId: string | null; }
export interface TransactionInput { date: string; description: string; amount: number; type: TransactionWithProject['type']; category: string; notes: string; projectId: string | null; }
```

### 3.7 View Model (`dashboardMetrics.ts`)
`buildDashboardView({ metrics, projectsSummary, cashflowData, tasks, transactions })` mengembalikan `DashboardView`:
`summary`, `projects` (maks 3 aktif), `cashflow` (label English), `financeBudget`, `todos` (semua tugas, maks 5 ditampilkan), `calendarEventDays`, `budget`.

---

## 4. SQL Queries

### 4.1 Metrics (`projectQueries.getMetrics`)
Satu query gabungan: `activeProjects` (`status='aktif'`), `openTasks` (`status!='done'`), `expenseThisMonth`, `incomeThisMonth` (filter `strftime('%Y-%m', date) = strftime('%Y-%m', 'now')`).

### 4.2 Projects Summary (`projectQueries.getProjectsSummary`)
```sql
SELECT
  p.id, p.name, p.description, p.start_date, p.deadline, p.status, p.total_budget, p.color,
  COALESCE((
    SELECT ROUND(100.0 * SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) / COUNT(*))
    FROM tasks WHERE project_id = p.id
  ), 0) AS progress,
  COALESCE((
    SELECT SUM(amount) FROM transactions
    WHERE project_id = p.id AND type = 'pengeluaran'
  ), 0) AS budget_used,
  COALESCE((SELECT COUNT(*) FROM tasks WHERE project_id = p.id), 0) AS task_total,
  COALESCE((SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'done'), 0) AS task_done
FROM projects p
ORDER BY CASE p.status WHEN 'aktif' THEN 0 ELSE 1 END, p.deadline ASC;
```

### 4.3 Cashflow 6 Bulan (`transactionQueries.getCashflowData`)
Recursive CTE identik dengan desain awal: 6 bulan (`-5 months` s/d bulan berjalan), `income`/`expense` per bulan. Label `CashflowPoint.label` diisi `getMonthLabel()` (locale `id`); chart Dashboard memakai label English dari `buildDashboardView`.

### 4.4 Query CRUD
- `projects.ts`: `getAll`, `getMetrics`, `getProjectsSummary`, `insert`, `update`, `deleteTasks` (`UPDATE tasks SET project_id = NULL WHERE project_id = $1`), `deleteTransactions` (idem), `delete`.
- `tasks.ts`: `getAll` (JOIN projects, urut belum selesai → deadline → created_at), `getOpenCount`, `insert`, `update`, `delete`.
- `transactions.ts`: `getCashflowData`, `getAll` (JOIN projects, urut tanggal terbaru), `insert`, `update`, `delete`.
- Semua parameter memakai placeholder `$1..$n`.

---

## 5. Data Flow

```
SQLite ──▶ api/db.ts ──▶ dashboardStore (Zustand) ──▶ buildDashboardView() ──▶ Components
              ▲                 │
              └── CRUD pages ──▶ fetchAll() setelah create/update/delete
```

1. **App Start** → `Pages` → `Providers` memanggil `dashboardStore.fetchAll()`.
2. **Migrations** → `Database.load('sqlite:flowspace.db')` memicu migrasi 001/002/003 via `add_migrations` di `src-tauri/src/lib.rs`.
3. **fetchAll()** memanggil 5 query paralel: `getMetrics`, `getProjectsSummary`, `getCashflowData`, `getTasks`, `getTransactions`; error disimpan di `error`.
4. **Dashboard/Analytics** memanggil `buildDashboardView(...)`; halaman CRUD memakai data store langsung + fungsi `create*/update*/delete*` di `api/db.ts`, lalu `fetchAll()`.
5. **Settings/TopBar/Sidebar** memakai `useUIStore` (persist `flowspace-ui`).

---

## 6. Dependencies (terpasang di `package.json`)

| Package | Version |
|---------|---------|
| `@tauri-apps/api` | ^2 |
| `@tauri-apps/plugin-sql` | 2.7.0 |
| `react` / `react-dom` | ^19.1.0 |
| `react-router-dom` | 6.30.6 |
| `zustand` | 4.5.7 |
| `tailwindcss` | 3.4.19 |
| `recharts` | 2.15.4 |
| `date-fns` | 3.6.0 |
| `lucide-react` | 1.94.0 |
| `clsx` / `tailwind-merge` | 2.1.1 / 3.7.3 |
| `@tauri-apps/cli` (dev) | ^2 |
| `@biomejs/biome` (dev) | 2.6.11 |
| `typescript` (dev) | ~6.0.3 |
| `vite` (dev) | ^8.0.16 |
| `@vitejs/plugin-react` (dev) | ^6.0.2 |
| `vitest` / `@vitest/coverage-v8` (dev) | 5.1.2 |
| `@testing-library/react` (dev) | 16.3.3 |
| `@testing-library/jest-dom` (dev) | 8.0.0 |
| `jsdom` (dev) | 31.3.0 |

**Tidak dipasang** (tidak dipakai): `react-hook-form`, `zod`, `@hookform/resolvers`, `plugin-dialog`, `plugin-fs`, `plugin-opener`.

---

## 7. Testing Plan

Target: **>50% coverage** untuk store dan utils.

File tes (20 tes, 5 file):
- `src/features/dashboard/store/dashboardStore.test.ts` — `fetchAll()` memanggil 5 query & mengisi state, `reset()`, error handling.
- `src/features/dashboard/dashboardMetrics.test.ts` — `buildDashboardView()` (summary, proyek, cashflow, budget, todos, kalender, over budget).
- `src/shared/utils/formatRupiah.test.ts` — format Rupiah positif/0/negatif.
- `src/shared/utils/dateHelpers.test.ts` — `formatDate`, `getMonthLabel`.
- `src/app/App.test.tsx` — render Dashboard dengan data, toggle to-do memanggil `updateTask`, render Projects/Finances/Tasks, nav 6 item + toggle sidebar.

Coverage terakhir: statements **64,87%** (branches 57,97%, functions 59,56%, lines 63,84%).
Tidak dites otomatis: komponen presentational murni, CRUD UI end-to-end (diuji manual di aplikasi release), migrasi (diverifikasi manual dengan DB baru).

---

## 8. Implementation Order (selesai semua)

| Step | Task | Status |
|------|------|--------|
| 1–3.5 | Scaffold, dependency, tooling, izin SQL | ✅ |
| 4–6 | Migrasi, connection + queries, `api/db.ts` | ✅ |
| 7–9 | Utils + tes, constants, types | ✅ |
| 10–13 | UI kit, `uiStore`, `dashboardStore`, hooks | ✅ |
| 14–16 | Komponen Dashboard, wiring routes, komposisi Dashboard | ✅ |
| 17 | Halaman CRUD: Projects, Finances, Tasks, Analytics, Settings | ✅ |
| 18–19 | Verifikasi migrasi & seed, tes, lint, typecheck | ✅ |
| 20 | `npm run tauri build` → `FlowSpace_0.1.0_x64_en-US.msi` & `FlowSpace_0.1.0_x64-setup.exe` | ✅ |

---

## Decisions Recorded in This Spec

| # | Decision | Value |
|---|----------|-------|
| 1 | Sidebar widths | Open **280px**, Collapsed **72px** |
| 2 | Sidebar state & profil | `useUIStore` + `persist` (key `flowspace-ui`) |
| 3 | Seed data | Runs **once** via `003_seed.sql` |
| 4 | Query layer | `api/db.ts` + query builder per tabel (tanpa SQL inline di komponen) |
| 5 | Tauri SQL | `tauri-plugin-sql` langsung (tanpa `invoke`) |
| 6 | Currency | INTEGER Rupiah, tampil via `formatRupiah()` |
| 7 | Theme | Dark only, token `UI.jpg` (`src/index.css`), label English |
| 8 | Dashboard data | `dashboardStore` + `buildDashboardView()` view model |
| 9 | CRUD | Full CRUD Projects/Transactions/Tasks; refresh via `fetchAll()` |
| 10 | Hapus proyek | Unlink `project_id` manual sebelum delete (FK pragma tidak aktif) |
| 11 | Form | Controlled state + validasi manual (tanpa RHF/Zod) |
| 12 | Installer | `productName: FlowSpace`, identifier `com.flowspace.desktop` |
| 13 | Test scope | Store + utils + view model + App smoke test |
