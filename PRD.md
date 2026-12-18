# FlowSpace Desktop - PRD

## Product Overview

**FlowSpace Desktop** adalah dashboard pribadi offline-first untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop Windows.

- **Target User**: Satu orang (pribadi)
- **Platform**: Windows (MSI installer)
- **Architecture**: Offline penuh, data lokal SQLite
- **Tech Stack**: Tauri 2 + React 18 + TypeScript + Vite + Tailwind CSS + Zustand + React Router v6 + Recharts + date-fns + React Hook Form + Zod + Biome

---

## MVP Scope (v1.0)

### Included Pages/Components

| Page | Components | Status |
|------|------------|--------|
| **Dashboard** | Sidebar, MetricCard (4), ProjectCard list, CashflowChart | ✅ MVP |
| **Proyek** | List, Create, Edit, Delete, Detail | 🔜 Post-MVP |
| **Keuangan** | TransactionList, CashflowChart, BudgetMeter, CSV Import | 🔜 Post-MVP |
| **To-Do** | TodoList, DeadlineCalendar | 🔜 Post-MVP |
| **Pengaturan** | Theme, Backup/Restore, Kategori custom | 🔜 Post-MVP |

### MVP Dashboard Components Detail

#### Sidebar
- Navigation items: Dashboard, Proyek, Keuangan, To-Do, Pengaturan
- Collapsible, icons + labels
- Active state highlight
- Item non-MVP (Proyek, Keuangan, To-Do, Pengaturan) navigate ke halaman placeholder "Segera hadir"

#### MetricCard (4 cards)
1. **Total Proyek Aktif** - count projects where status = 'aktif'
2. **Total Tugas Terbuka** - count tasks where status != 'done'
3. **Pengeluaran Bulan Ini** - sum transactions (type=pengeluaran) current month
4. **Pemasukan Bulan Ini** - sum transactions (type=pemasukan) current month

#### ProjectCard (list)
Per project menampilkan:
- Nama proyek
- Progress % (berdasar task completion)
- Deadline
- Status badge: Aktif / Selesai / Dihentikan
- Budget terpakai vs total (dari transaksi linked ke project)

#### CashflowChart
- Line/Area chart: Pemasukan vs Pengeluaran per bulan (6 bulan terakhir)
- Tooltip detail per titik
- Legend toggle series

---

## Data Model

### Projects Table
```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  start_date TEXT NOT NULL, -- ISO 8601
  deadline TEXT NOT NULL,   -- ISO 8601
  status TEXT NOT NULL CHECK (status IN ('aktif','selesai','dihentikan')),
  total_budget INTEGER DEFAULT 0,
  color TEXT,               -- hex color for UI
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### Tasks Table
```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL CHECK (status IN ('todo','in-progress','done')),
  priority TEXT NOT NULL CHECK (priority IN ('tinggi','sedang','rendah')),
  deadline TEXT,            -- ISO 8601, nullable
  project_id TEXT,          -- FK to projects, nullable
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,       -- ISO 8601
  description TEXT NOT NULL,
  amount INTEGER NOT NULL,     -- positive number (Rupiah, tanpa desimal)
  type TEXT NOT NULL CHECK (type IN ('pemasukan','pengeluaran')),
  category TEXT NOT NULL,
  notes TEXT,
  project_id TEXT,          -- FK to projects, nullable
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);
```

### Categories (Reference Data)
**Pemasukan**: Gaji, Freelance, Investasi, Lainnya
**Pengeluaran**: Makanan, Transport, Hiburan, Belanja, Tagihan, Kesehatan, Pendidikan, Lainnya

---

## Feature Specifications

### F1: Dashboard (MVP)
- Load metrics from SQLite on mount
- Updates via Zustand store
- Desktop-first layout: 4 kolom MetricCard, sidebar fixed 280px, content area flex-1

### F2: Project CRUD (Post-MVP)
- Create/Edit modal with form validation (RHF + Zod)
- Status workflow: aktif → selesai/dihentikan
- Budget tracking: sum linked transactions vs total_budget
- Color picker untuk project theme

### F3: Finance (Post-MVP)
#### Manual Entry
- Form: Tanggal, Deskripsi, Jumlah, Tipe, Kategori, Catatan, Project (optional)
- Validasi: amount > 0, required fields

#### CSV Import
- File picker via tauri-plugin-dialog
- Parse CSV: Tanggal, Deskripsi, Jumlah, Tipe, Kategori, Catatan
- Preview modal dengan row validation
- Batch insert dengan transaction
- Error handling: skip invalid rows, report summary

#### TransactionList
- Table dengan sort/filter: tanggal, tipe, kategori, project
- Pagination (50 per page)
- Inline edit/delete

#### BudgetMeter
- Progress bar: spent / budget per kategori per bulan
- Alert threshold: 80% warning, 100% danger

### F4: To-Do (Post-MVP)
#### TodoList
- Group by: status, project, priority
- Drag-drop reorder (status columns)
- Quick add: enter title → create task

#### DeadlineCalendar
- Monthly calendar view
- Dots/indicators untuk task deadlines
- Click date → filter tasks due that day

### F5: Settings (Post-MVP)
- Export/Import database (backup/restore)
- Custom category management
- App info & version

---

## UI/UX Specification

### Theme (Dark Only)
| Token | Value | Usage |
|-------|-------|-------|
| `--bg-primary` | #0D1117 | Page background |
| `--bg-surface` | #161B22 | Cards, modals, sidebar |
| `--bg-elevated` | #21262D | Hover states, dropdowns |
| `--fg-primary` | #E6EDF3 | Primary text |
| `--fg-secondary` | #8B949E | Muted text |
| `--accent-primary` | #FF6B35 | Primary actions, links, charts |
| `--accent-hover` | #FF8A5B | Hover states |
| `--border-default` | #30363D | Borders, dividers |
| `--status-success` | #3FB950 | Done, income |
| `--status-warning` | #D29922 | In-progress, near budget |
| `--status-danger` | #F85149 | Overdue, over budget |
| `--status-info` | #58A6FF | Info, pemasukan chart |

### Typography
- **Font**: System UI stack (Inter fallback)
- **Scale**: xs(12) sm(14) base(16) lg(18) xl(20) 2xl(24) 3xl(30)
- **Weight**: normal(400) medium(500) semibold(600) bold(700)

### Spacing
- Base unit: 4px
- Scale: 1(4) 2(8) 3(12) 4(16) 5(20) 6(24) 8(32) 10(40) 12(48) 16(64)

### Border Radius
- sm: 4px, md: 8px, lg: 12px, full: 9999px

### Shadows
- sm: 0 1px 2px rgba(0,0,0,0.3)
- md: 0 4px 6px rgba(0,0,0,0.4)
- lg: 0 10px 15px rgba(0,0,0,0.5)

### Component States
All interactive: default, hover, focus-visible, active, disabled

---

## Technical Architecture

### Project Structure (Feature-Based)
```
src/
├── app/
│   ├── main.tsx           # Entry
│   ├── App.tsx            # Router + Providers
│   ├── routes.tsx         # Route definitions
│   └── providers.tsx      # Zustand providers
├── features/
│   ├── dashboard/
│   │   ├── components/    # MetricCard, ProjectCard, CashflowChart, Sidebar
│   │   ├── hooks/         # useDashboardMetrics, useProjectsSummary
│   │   ├── store/         # dashboardStore (Zustand)
│   │   └── types.ts
│   ├── projects/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── api/           # Tauri commands
│   │   └── types.ts
│   ├── finance/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── api/
│   │   ├── utils/         # csvParser, categoryHelpers
│   │   └── types.ts
│   └── todos/
│       ├── components/
│       ├── hooks/
│       ├── store/
│       ├── api/
│       └── types.ts
├── shared/
│   ├── components/        # Button, Input, Modal, Table, Card, Badge, etc.
│   ├── hooks/             # useLocalStorage, useDebounce, etc.
│   ├── utils/             # dateHelpers, formatRupiah, formatters, validators
│   ├── types/             # Common types (Id, Timestamp, etc.)
│   └── constants/         # Categories, statuses, priorities
├── db/
│   ├── migrations/        # SQL files (001_init.sql, 002_...)
│   ├── connection.ts      # Tauri SQL setup
│   └── queries/           # Prepared statements per feature
└── tauri/
    └── commands.ts        # Exported invoke wrappers
```

### State Management (Zustand)
- One store per feature: `useDashboardStore`, `useProjectsStore`, `useFinanceStore`, `useTodosStore`
- Shared UI store: `useUIStore` (sidebar open, modals, toasts)
- Persist middleware untuk UI preferences only (not data)

### Tauri Commands Pattern
```typescript
// db/queries/projects.ts
export const projectQueries = {
  getAll: 'SELECT * FROM projects ORDER BY created_at DESC',
  getById: 'SELECT * FROM projects WHERE id = ?',
  create: `INSERT INTO projects (id, name, description, start_date, deadline, status, total_budget, color)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  update: `UPDATE projects SET name=?, description=?, start_date=?, deadline=?, status=?, total_budget=?, color=?, updated_at=datetime('now') WHERE id=?`,
  delete: 'DELETE FROM projects WHERE id = ?',
};

// tauri/commands.ts
export async function getProjects(): Promise<Project[]> {
  const db = await Database.load('sqlite:flowspace.db');
  return await db.select<Project[]>('SELECT * FROM projects ORDER BY created_at DESC');
}
```

### Migration Strategy
- Files: `src/db/migrations/001_init.sql`, `002_add_indexes.sql`, etc.
- Didaftarkan lewat tauri-plugin-sql (add_migrations di lib.rs), jalan otomatis saat app start
- Track applied migrations in `__migrations` table

---

## Acceptance Criteria (MVP)

### Dashboard
- [ ] Sidebar navigasi 5 item, collapsible, active state
- [ ] 4 MetricCard tampil data real dari SQLite
- [ ] ProjectCard list render semua project dengan info lengkap
- [ ] CashflowChart render line chart 6 bulan (pemasukan vs pengeluaran)

### Database
- [ ] 3 tabel terbuat via migration files
- [ ] Indexes pada FK dan kolom filter sering (date, status, project_id)
- [ ] Seed data contoh untuk demo (wajib, dijalankan saat database kosong)

### Build & Config
- [ ] `npm run tauri build` produce MSI installer
- [ ] Biome pass: `npm run lint` & `npm run format`
- [ ] TypeScript strict mode pass
- [ ] Vitest + RTL run, coverage >50% untuk store dan utils saja (logic kritis)

---

## Post-MVP Roadmap

| Phase | Features |
|-------|----------|
| **v1.1** | Project CRUD, Finance manual entry + CSV import, TransactionList |
| **v1.2** | BudgetMeter, TodoList + DeadlineCalendar |
| **v1.3** | Settings (backup/restore, custom categories), keyboard shortcuts |
| **v2.0** | Data visualization upgrade, reports export (PDF/Excel), plugins |

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Tauri 2 API changes | Low | High | Pin versions, test early |
| SQLite performance large data | Low | Medium | Indexes, pagination, virtual list |
| CSV parsing edge cases | Medium | Medium | Robust parser, preview + validation |
| Windows-only path issues | Low | Low | Use tauri-plugin-fs APIs, test on target |

---

## Definition of Done (per feature)
- TypeScript strict, no `any`
- Biome clean
- Unit tests for logic (store, hooks, utils)
- Component tests for critical UI
- Manual QA checklist passed
- Documented in CHANGELOG.md