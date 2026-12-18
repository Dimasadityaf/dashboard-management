# FlowSpace Desktop - Technical Specification (MVP v1.0)

> Source: PRD.md + context.md | Scope: **Dashboard page only**

---

## 1. Final Folder Structure (MVP)

```
src/
├── app/
│   ├── main.tsx                 # Entry point
│   ├── App.tsx                  # Router + Providers
│   ├── routes.tsx               # Route definitions (Dashboard + placeholders)
│   └── providers.tsx            # Zustand providers (dashboard, UI)
├── features/
│   ├── dashboard/               # ✅ MVP
│   │   ├── components/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── MetricCard.tsx
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── ProjectCardList.tsx
│   │   │   └── CashflowChart.tsx
│   │   ├── hooks/
│   │   │   ├── useDashboardMetrics.ts
│   │   │   └── useProjectsSummary.ts
│   │   ├── store/
│   │   │   └── dashboardStore.ts          # Zustand: metrics, projects, cashflow
│   │   └── types.ts
│   ├── projects/                # 🔜 Post-MVP (folder exists, empty)
│   ├── finance/                 # 🔜 Post-MVP
│   └── todos/                   # 🔜 Post-MVP
├── shared/
│   ├── components/              # Base UI (MVP: Button, Card, Badge, PlaceholderPage)
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   └── PlaceholderPage.tsx
│   ├── hooks/
│   │   └── useMediaQuery.ts     # Optional: responsive breakpoint
│   ├── utils/
│   │   ├── formatRupiah.ts      # Integer (Rupiah) -> "Rp 1.250.000"
│   │   └── dateHelpers.ts       # date-fns wrappers
│   ├── types/
│   │   ├── common.ts            # Id, Timestamp, UUID
│   │   └── enums.ts             # ProjectStatus, TaskStatus, TransactionType
│   └── constants/
│       ├── categories.ts        # Income/Expense categories
│       └── colors.ts            # Project color palette
├── db/
│   ├── migrations/
│   │   ├── 001_init.sql
│   │   ├── 002_add_indexes.sql
│   │   └── 003_seed.sql
│   ├── connection.ts            # Database.load('sqlite:flowspace.db')
│   └── queries/
│       ├── projects.ts          # projectQueries
│       ├── tasks.ts             # taskQueries
│       └── transactions.ts      # transactionQueries
└── api/
    └── db.ts                    # Tauri SQL wrappers (replaces tauri/commands.ts)
```

**Notes:**
- Post-MVP folders exist but contain only `types.ts` (shared enums) or stay empty
- `api/db.ts` uses `tauri-plugin-sql` directly, not `invoke`
- `providers.tsx` creates Zustand stores with `persist` middleware for UI preferences

---

## 2. Database Schema & Migrations

### 2.1 Tables (from PRD, INTEGER for money)

```sql
-- 001_init.sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  start_date TEXT NOT NULL,
  deadline TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('aktif','selesai','dihentikan')),
  total_budget INTEGER DEFAULT 0,
  color TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL CHECK (status IN ('todo','in-progress','done')),
  priority TEXT NOT NULL CHECK (priority IN ('tinggi','sedang','rendah')),
  deadline TEXT,
  project_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  description TEXT NOT NULL,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('pemasukan','pengeluaran')),
  category TEXT NOT NULL,
  notes TEXT,
  project_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);


```

### 2.2 Indexes (002_add_indexes.sql)

```sql
-- Projects
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at);

-- Tasks
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_deadline ON tasks(deadline);

-- Transactions
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_project_id ON transactions(project_id);
CREATE INDEX idx_transactions_type_date ON transactions(type, date);
```

### 2.3 Seed Data (003_seed.sql) — **runs ONCE at app start via migration**

```sql
-- 003_seed.sql
-- 4 Projects (mixed status) - dates relative to 'now'
INSERT INTO projects (id, name, description, start_date, deadline, status, total_budget, color) VALUES
('p1', 'Website Redesign', 'Redesain website perusahaan',
 date('now','start of month','-5 months','+10 days'),
 date('now','start of month','+6 months','-5 days'), 'aktif', 50000000, '#FF6B35'),
('p2', 'Mobile App', 'Aplikasi mobile internal',
 date('now','start of month','-4 months','+5 days'),
 date('now','start of month','+8 months','-10 days'), 'aktif', 75000000, '#58A6FF'),
('p3', 'API Integration', 'Integrasi payment gateway',
 date('now','start of month','-8 months','+3 days'),
 date('now','start of month','-1 months','-2 days'), 'selesai', 30000000, '#3FB950'),
('p4', 'Legacy Migration', 'Migrasi sistem lama',
 date('now','start of month','-11 months','+7 days'),
 date('now','start of month','-2 months','-3 days'), 'dihentikan', 20000000, '#F85149');

-- 15 Tasks (spread across projects) - deadlines relative to 'now'
INSERT INTO tasks (id, title, description, status, priority, deadline, project_id) VALUES
('t1', 'Design system setup', 'Setup design tokens & components', 'done', 'tinggi',
 date('now','start of month','-4 months','+15 days'), 'p1'),
('t2', 'Homepage redesign', 'Hero, features, testimonials', 'in-progress', 'tinggi',
 date('now','start of month','+2 months','+10 days'), 'p1'),
('t3', 'Dashboard UI', 'Admin dashboard layout', 'todo', 'sedang',
 date('now','start of month','+3 months','+5 days'), 'p1'),
('t4', 'Auth flow', 'Login, register, forgot password', 'done', 'tinggi',
 date('now','start of month','+2 months','+1 days'), 'p2'),
('t5', 'Push notifications', 'FCM setup & templates', 'todo', 'sedang',
 date('now','start of month','+5 months','+5 days'), 'p2'),
('t6', 'Offline sync', 'SQLite sync engine', 'in-progress', 'tinggi',
 date('now','start of month','+6 months','+15 days'), 'p2'),
('t7', 'Payment SDK', 'Integrate Midtrans SDK', 'done', 'tinggi',
 date('now','start of month','-2 months','+15 days'), 'p3'),
('t8', 'Webhook handler', 'Handle payment callbacks', 'done', 'sedang',
 date('now','start of month','-1 months','+15 days'), 'p3'),
('t9', 'Refund flow', 'Process refunds via API', 'done', 'rendah',
 date('now','start of month','-1 months','+2 days'), 'p3'),
('t10', 'Data audit', 'Audit legacy database', 'done', 'tinggi',
 date('now','start of month','-7 months','+15 days'), 'p4'),
('t11', 'Migration scripts', 'Write ETL scripts', 'in-progress', 'tinggi',
 date('now','start of month','-4 months','+15 days'), 'p4'),
('t12', 'User training', 'Train staff on new system', 'todo', 'sedang',
 date('now','start of month','-3 months','+15 days'), 'p4'),
('t13', 'Standalone task 1', 'Personal admin', 'done', 'rendah',
 date('now','start of month','+1 months','+1 days'), NULL),
('t14', 'Standalone task 2', 'Learning React', 'in-progress', 'sedang',
 date('now','start of month','+3 months','+1 days'), NULL),
('t15', 'Standalone task 3', 'Portfolio update', 'todo', 'rendah',
 date('now','start of month','+5 months','+1 days'), NULL);

-- Transactions: 6 months (exact), income + expense, some linked to projects
-- Columns: (id, date, description, amount, type, category, notes, project_id)
-- Amounts in Rupiah (INTEGER, no decimals)
-- 'Investasi' as expense category changed to 'Lainnya'

-- Month -5 (5 months ago)
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx1',  date('now','start of month','-5 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx2',  date('now','start of month','-5 months','+10 days'), 'Freelance Project A', 8000000, 'pemasukan', 'Freelance', '', 'p1'),
('tx3',  date('now','start of month','-5 months','+12 days'), 'Beli domain & hosting', 500000, 'pengeluaran', 'Belanja', '', 'p1'),
('tx4',  date('now','start of month','-5 months','+15 days'), 'Makan siang meeting', 300000, 'pengeluaran', 'Makanan', '', 'p1'),
('tx5',  date('now','start of month','-5 months','+20 days'), 'Transport project', 450000, 'pengeluaran', 'Transport', '', 'p2'),
('tx6',  date('now','start of month','-5 months','+25 days'), 'Beli saham', 2000000, 'pengeluaran', 'Lainnya', '', NULL);

-- Month -4
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx7',  date('now','start of month','-4 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx8',  date('now','start of month','-4 months','+10 days'), 'Bonus project selesai', 5000000, 'pemasukan', 'Freelance', '', 'p3'),
('tx9',  date('now','start of month','-4 months','+15 days'), 'Hadiah natal team', 1200000, 'pengeluaran', 'Hiburan', '', 'p1'),
('tx10', date('now','start of month','-4 months','+18 days'), 'Software license', 2500000, 'pengeluaran', 'Belanja', '', 'p2'),
('tx11', date('now','start of month','-4 months','+22 days'), 'Tagihan listrik', 800000, 'pengeluaran', 'Tagihan', '', NULL),
('tx12', date('now','start of month','-4 months','+27 days'), 'Makan malam team', 900000, 'pengeluaran', 'Makanan', '', 'p3');

-- Month -3
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx13', date('now','start of month','-3 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx14', date('now','start of month','-3 months','+8 days'),  'Freelance Project B', 12000000, 'pemasukan', 'Freelance', '', 'p2'),
('tx15', date('now','start of month','-3 months','+12 days'), 'Beli laptop baru', 15000000, 'pengeluaran', 'Belanja', '', NULL),
('tx16', date('now','start of month','-3 months','+15 days'), 'Meeting klien', 400000, 'pengeluaran', 'Makanan', '', 'p1'),
('tx17', date('now','start of month','-3 months','+20 days'), 'Transport', 600000, 'pengeluaran', 'Transport', '', 'p2'),
('tx18', date('now','start of month','-3 months','+25 days'), 'Kesehatan checkup', 1500000, 'pengeluaran', 'Kesehatan', '', NULL);

-- Month -2
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx19', date('now','start of month','-2 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx20', date('now','start of month','-2 months','+10 days'), 'Dividen investasi', 3000000, 'pemasukan', 'Investasi', '', NULL),
('tx21', date('now','start of month','-2 months','+14 days'), 'Valentine dinner', 800000, 'pengeluaran', 'Makanan', '', NULL),
('tx22', date('now','start of month','-2 months','+18 days'), 'Server hosting', 1200000, 'pengeluaran', 'Tagihan', '', 'p1'),
('tx23', date('now','start of month','-2 months','+22 days'), 'Beli buku', 350000, 'pengeluaran', 'Pendidikan', '', NULL),
('tx24', date('now','start of month','-2 months','+27 days'), 'Parkir & tol', 250000, 'pengeluaran', 'Transport', '', NULL);

-- Month -1
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx25', date('now','start of month','-1 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx26', date('now','start of month','-1 months','+10 days'), 'Freelance Project C', 9000000, 'pemasukan', 'Freelance', '', 'p1'),
('tx27', date('now','start of month','-1 months','+15 days'), 'Team building', 3000000, 'pengeluaran', 'Hiburan', '', 'p2'),
('tx28', date('now','start of month','-1 months','+20 days'), 'Beli monitor', 4500000, 'pengeluaran', 'Belanja', '', NULL),
('tx29', date('now','start of month','-1 months','+25 days'), 'Tagihan internet', 500000, 'pengeluaran', 'Tagihan', '', NULL),
('tx30', date('now','start of month','-1 months','+27 days'), 'Obat & vitamin', 600000, 'pengeluaran', 'Kesehatan', '', NULL);

-- Month 0 (current month) - offsets +1/+2 days only (no future dates)
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx31', date('now','start of month','+1 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx32', date('now','start of month','+2 days'), 'Freelance urgent', 7000000, 'pemasukan', 'Freelance', '', 'p3'),
('tx33', date('now','start of month','+1 days'), 'Makan team', 1100000, 'pengeluaran', 'Makanan', '', 'p1'),
('tx34', date('now','start of month','+2 days'), 'Transport airport', 550000, 'pengeluaran', 'Transport', '', 'p2'),
('tx35', date('now','start of month','+1 days'), 'Subscription tools', 800000, 'pengeluaran', 'Tagihan', '', NULL),
('tx36', date('now','start of month','+2 days'), 'Beli reksadana', 5000000, 'pengeluaran', 'Lainnya', '', NULL);
```

---

## 3. Dashboard Components

### 3.1 Sidebar
| Aspect | Detail |
|--------|--------|
| **Props** | `isCollapsed: boolean`, `onToggle: () => void`, `activeRoute: string` |
| **State** | `isCollapsed` persisted in `useUIStore` (Zustand + persist middleware) |
| **Width** | Open: **280px**, Collapsed: **72px** (icons only) |
| **Data Source** | Static nav items: `[{label: 'Dashboard', href: '/', icon: Home}, {label: 'Proyek', href: '/projects', icon: Folder}, {label: 'Keuangan', href: '/finance', icon: Wallet}, {label: 'To-Do', href: '/todos', icon: CheckSquare}, {label: 'Pengaturan', href: '/settings', icon: Settings}]` |
| **Non-MVP Items** | Navigate to `PlaceholderPage` with "Segera hadir" |

### 3.2 MetricCard
| Aspect | Detail |
|--------|--------|
| **Props** | `title: string`, `value: string \| number`, `icon: ReactNode`, `trend?: { value: number; label: string }`, `color?: 'income' \| 'expense' \| 'neutral' \| 'task'` |
| **State** | None (pure presentational) |
| **Data Source** | `useDashboardMetrics()` → `dashboardStore.metrics` |
| **4 Instances** | 1. Total Proyek Aktif (count) 2. Total Tugas Terbuka (count) 3. Pengeluaran Bulan Ini (formatRupiah) 4. Pemasukan Bulan Ini (formatRupiah) |

### 3.3 ProjectCard
| Aspect | Detail |
|--------|--------|
| **Props** | `project: ProjectWithStats` (see types) |
| **State** | None |
| **Data Source** | `useProjectsSummary()` → `dashboardStore.projectsSummary` |
| **Displayed Fields** | Name, Progress % (tasks done/total), Deadline (formatted), Status Badge, Budget Used vs Total (formatRupiah) |

### 3.4 ProjectCardList
| Aspect | Detail |
|--------|--------|
| **Props** | None |
| **State** | None |
| **Data Source** | `useProjectsSummary()` → maps to `ProjectCard[]` |

### 3.5 CashflowChart
| Aspect | Detail |
|--------|--------|
| **Props** | `data: CashflowPoint[]` |
| **State** | `selectedSeries: ('income' \| 'expense')[]` (local UI state) |
| **Data Source** | `useDashboardMetrics()` → `dashboardStore.cashflowData` |
| **Chart Type** | Recharts `AreaChart` with two series (pemasukan: `--status-info`, pengeluaran: `--status-danger`) |
| **X-Axis** | 6 months (e.g., "Jul 26", "Agu 26", ..., "Des 26") |
| **Tooltip** | Custom: shows both income & expense for hovered month |

### 3.6 Shared Types (`features/dashboard/types.ts`)

```typescript
export interface ProjectWithStats {
  id: string;
  name: string;
  deadline: string;
  status: 'aktif' | 'selesai' | 'dihentikan';
  totalBudget: number;
  color: string;
  progress: number;           // 0-100
  budgetUsed: number;         // sum of linked transactions (pengeluaran)
  taskTotal: number;
  taskDone: number;
}

export interface CashflowPoint {
  month: string;              // "2024-11", "2024-12", ...
  label: string;              // "Nov 26"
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
```

---

## 4. SQL Queries

### 4.1 MetricCard Queries

**Total Proyek Aktif**
```sql
SELECT COUNT(*) as count FROM projects WHERE status = 'aktif';
```

**Total Tugas Terbuka**
```sql
SELECT COUNT(*) as count FROM tasks WHERE status != 'done';
```

**Pengeluaran Bulan Ini**
```sql
SELECT COALESCE(SUM(amount), 0) as total
FROM transactions
WHERE type = 'pengeluaran'
  AND strftime('%Y-%m', date) = strftime('%Y-%m', 'now');
```

**Pemasukan Bulan Ini**
```sql
SELECT COALESCE(SUM(amount), 0) as total
FROM transactions
WHERE type = 'pemasukan'
  AND strftime('%Y-%m', date) = strftime('%Y-%m', 'now');
```

### 4.2 ProjectCardList Query (with stats) — subqueries to avoid row fan-out

```sql
SELECT
  p.id,
  p.name,
  p.deadline,
  p.status,
  p.total_budget,
  p.color,
  -- Progress from tasks subquery
  COALESCE((
    SELECT ROUND(100.0 * SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) / COUNT(*))
    FROM tasks WHERE project_id = p.id
  ), 0) as progress,
  -- Budget used from transactions subquery
  COALESCE((
    SELECT SUM(amount) FROM transactions
    WHERE project_id = p.id AND type = 'pengeluaran'
  ), 0) as budget_used,
  -- Task counts from tasks subquery
  COALESCE((SELECT COUNT(*) FROM tasks WHERE project_id = p.id), 0) as task_total,
  COALESCE((SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'done'), 0) as task_done
FROM projects p
ORDER BY CASE p.status WHEN 'aktif' THEN 0 ELSE 1 END, p.deadline ASC;
```

### 4.3 CashflowChart Query (6 months) — recursive CTE for exact 6 months, label formatted in TypeScript

```sql
WITH RECURSIVE months(month_start) AS (
  SELECT date('now', 'start of month', '-5 months')
  UNION ALL
  SELECT date(month_start, '+1 month')
  FROM months
  WHERE month_start < date('now', 'start of month')
)
SELECT
  strftime('%Y-%m', m.month_start) as month,
  COALESCE(SUM(CASE WHEN tr.type = 'pemasukan' THEN tr.amount END), 0) as income,
  COALESCE(SUM(CASE WHEN tr.type = 'pengeluaran' THEN tr.amount END), 0) as expense
FROM months m
LEFT JOIN transactions tr
  ON strftime('%Y-%m', tr.date) = strftime('%Y-%m', m.month_start)
GROUP BY m.month_start
ORDER BY m.month_start ASC;
```

**TypeScript label formatting** (in `dateHelpers.ts` using `date-fns` locale `id`):
```typescript
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export function getMonthLabel(month: string): string {
  // month = "2025-01"
  const [year, monthNum] = month.split('-').map(Number);
  return format(new Date(year, monthNum - 1), 'MMM yy', { locale: id });
  // Returns "Jan 26", "Des 26", etc. in Indonesian
}
```

---

## 5. Data Flow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐     ┌──────────────┐
│   SQLite    │────▶│  api/db.ts   │────▶│  dashboardStore │────▶│  Components  │
│  (file)     │     │  (queries)   │     │  (Zustand)      │     │  (React)     │
└─────────────┘     └──────────────┘     └─────────────────┘     └──────────────┘
                           │                      │                       │
                           ▼                      ▼                       ▼
                    001/002/003.sql         getMetrics()          MetricCard
                    (migrations)            getProjectsSummary()             ProjectCard
                                            getCashflowData()      CashflowChart
```

**Details:**

1. **App Start** → `Database.load('sqlite:flowspace.db')` (tauri-plugin-sql)
2. **Migrations** → Auto-applied via `add_migrations` in `lib.rs` (001, 002, 003)
3. **Dashboard Mount** → `dashboardStore.fetchAll()` calls **aggregate queries from Section 4**:
   - `projectQueries.getMetrics()` → returns `{ activeProjects, openTasks, expenseThisMonth, incomeThisMonth }` (Section 4.1)
   - `projectQueries.getProjectsSummary()` → returns `ProjectWithStats[]` (Section 4.2)
   - `transactionQueries.getCashflowData()` → returns `{ month, income, expense }[]` (Section 4.3)
4. **Store** → Stores pre-aggregated results directly (no recomputation from raw rows)
5. **Components** → Subscribe via `useDashboardStore(state => state.metrics)` etc.
6. **Updates** → Post-MVP: CRUD actions call `api/db.ts` → `store.fetchAll()` → re-render

---

## 6. Dependencies (Pinned Versions)

> Versi paket Tauri, React, dan Vite mengikuti hasil scaffold create-tauri-app. Paket tambahan dipasang dengan `npm install --save-exact`.

| Package | Version | Purpose |
|---------|---------|---------|
| `@tauri-apps/api` | `2.0.0` | Tauri core |
| `@tauri-apps/plugin-sql` | `2.0.0` | SQLite access |
| `react` | `18.2.0` | UI |
| `react-dom` | `18.2.0` | UI |
| `react-router-dom` | `6.22.0` | Routing |
| `zustand` | `4.5.0` | State |
| `tailwindcss` | `3.4.0` | Styling |
| `recharts` | `2.12.0` | Charts |
| `date-fns` | `3.3.0` | Dates |
| `lucide-react` | `0.330.0` | Icons |
| `clsx` | `2.1.0` | Class names |
| `tailwind-merge` | `2.2.0` | Tailwind merge |

**Post-MVP (not installed for MVP):**
| Package | Version | Purpose |
|---------|---------|---------|
| `@tauri-apps/plugin-dialog` | `2.0.0` | File picker |
| `@tauri-apps/plugin-fs` | `2.0.0` | File ops |
| `@tauri-apps/plugin-opener` | `2.0.0` | Open file/folder |
| `react-hook-form` | `7.50.0` | Forms |
| `zod` | `3.22.0` | Validation |
| `@hookform/resolvers` | `3.3.0` | RHF + Zod |

**Dev Dependencies:**
| Package | Version |
|---------|---------|
| `@biomejs/biome` | `1.6.0` |
| `typescript` | `5.3.0` |
| `vite` | `5.1.0` |
| `@vitejs/plugin-react` | `4.2.0` |
| `vitest` | `1.3.0` |
| `@testing-library/react` | `14.2.0` |
| `@testing-library/jest-dom` | `6.4.0` |
| `jsdom` | `24.0.0` |
| `@tauri-apps/cli` | `2.0.0` |

---

## 7. Testing Plan (Store & Utils Only)

> Target: **>50% coverage** for store and utils (logic kritis)

### 7.1 Store Tests (`features/dashboard/store/dashboardStore.test.ts`)
- `fetchAll()` memanggil 3 query agregat (`getMetrics`, `getProjectsSummary`, `getCashflowData`) dan menyimpan hasilnya ke state
- `reset()` mengosongkan state

### 7.2 Utils Tests
| File | Functions to Test |
|------|-------------------|
| `shared/utils/formatRupiah.ts` | `formatRupiah(1250000) === 'Rp 1.250.000'`, `formatRupiah(0) === 'Rp 0'`, negative handling |
| `shared/utils/dateHelpers.ts` | `formatDate`, `getMonthLabel` |

### 7.3 Not Tested (MVP)
- Components (UI)
- Hooks (trivial wrappers)
- Tauri commands (integration, manual QA)
- Migrations (run once, verified manually)

---

## 8. Suggested Implementation Order

| Step | Task | Output |
|------|------|--------|
| **1** | `npm create tauri-app@latest` → React + TS + Vite | Working Tauri skeleton |
| **2** | Install all dependencies (prod + dev) | `package.json` complete |
| **3** | Configure: Tailwind, Biome, TypeScript strict, Vitest, path aliases (`@/*`) | Clean lint/typecheck/test |
| **3.5** | Tauri SQL permissions: add `sql:default` and `sql:allow-execute` to `src-tauri/capabilities/default.json`; enable `sqlite` feature in `src-tauri/Cargo.toml` (`tauri-plugin-sql = { version = "2", features = ["sqlite"] }`) | SQL access granted |
| **4** | Write migrations: `001_init.sql`, `002_add_indexes.sql`, `003_seed.sql` | `src/db/migrations/` |
| **5** | Implement `db/connection.ts` + `db/queries/{projects,tasks,transactions}.ts` | Type-safe query builders |
| **6** | Implement `api/db.ts` (wrappers using `Database.load`) | Tauri SQL layer |
| **7** | Create `shared/utils/{formatRupiah,dateHelpers}.ts` + tests | Formatting & date logic |
| **8** | Create `shared/constants/{categories,colors}.ts` | Reference data |
| **9** | Create `shared/types/{common,enums}.ts` | Shared types |
| **10** | Create `shared/components/{Button,Card,Badge,PlaceholderPage}.tsx` | Base UI kit |
| **11** | Create `useUIStore` (sidebar collapse persist) | UI state |
| **12** | Create `dashboardStore` + `fetchAll()` + computed selectors | Data store |
| **13** | Create hooks: `useDashboardMetrics`, `useProjectsSummary` | Store selectors |
| **14** | Build components: `Sidebar`, `MetricCard`, `ProjectCard`, `ProjectCardList`, `CashflowChart` | Dashboard UI |
| **15** | Wire `App.tsx`, `routes.tsx`, `providers.tsx` | Routing + providers |
| **16** | Dashboard page composition | `/` route working |
| **17** | Placeholder pages for `/projects`, `/finance`, `/todos`, `/settings` | Nav targets |
| **18** | Run migrations verification, seed data check | Data loads |
| **19** | Run tests (`npm test`), lint (`npm run lint`), typecheck | CI passes |
| **20** | `npm run tauri build` → MSI installer | Distributable |

---

## Decisions Recorded in This Spec

| # | Decision | Value |
|---|----------|-------|
| 1 | Sidebar widths | Open: **280px**, Collapsed: **72px** |
| 2 | Sidebar state | `useUIStore` with `persist` middleware |
| 3 | Seed data | Runs **once** via `003_seed.sql` migration (not "when empty") |
| 4 | `getProjects()` example | Uses `projectQueries.getAll` (no inline SQL) |
| 5 | Tauri SQL layer | `api/db.ts` (not `tauri/commands.ts`) using `tauri-plugin-sql` |
| 6 | Currency | Stored as **INTEGER** (Rupiah), displayed via `formatRupiah()` |
| 7 | Theme | Dark only, tokens from PRD |
| 8 | Post-MVP folders | Exist but minimal/empty |
| 9 | Test scope | Store + utils only, >50% coverage |

---

**Next:** Begin implementation at Step 1. Ready when you are.