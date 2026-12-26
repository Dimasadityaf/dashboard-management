# FlowSpace Desktop - Technical Specification (v1.1)

> Source: PRD.md + CONTEXT.md | Scope: **semua halaman** (Dashboard, Proyek, Keuangan, Tugas, Analitik, Pengaturan)
> Status: terimplementasi, termasuk desain clean (V06) dan cadangan data (V07): 64 tes lolos, 12 file, dan 5 tes Rust. Installer `FlowSpace_1.1.0` dibuat ulang 2026-12-23 dengan V06, belum memuat V07. Mode web localStorage via `src/api/webDb.ts` + `npm run dev:web`.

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
├── assets/latar.svg             # latar gradasi aplikasi
├── index.css                    # token warna, font, .app-shell, .checkbox
├── features/
│   ├── dashboard/
│   │   ├── components/
│   │   │   ├── Sidebar.tsx            # logo, 5 menu, Proyek aktif, Pengaturan, ciut 200/72px
│   │   │   ├── TopBar.tsx             # sapaan, tanggal, Buat baru, Cari, Notifikasi, avatar
│   │   │   ├── SummaryCard.tsx        # Ringkasan
│   │   │   ├── CashflowChart.tsx      # Arus kas 6 bulan (+ CashflowChart.test.ts)
│   │   │   ├── ProgressCard.tsx       # tiga cincin progres
│   │   │   ├── UpcomingTasks.tsx      # Tenggat berikutnya
│   │   │   ├── OverdueTasks.tsx       # Perlu dikejar
│   │   │   ├── AddTaskCard.tsx        # kartu putus-putus ↔ form tambah tugas
│   │   │   ├── ActiveProjects.tsx     # Proyek berjalan
│   │   │   ├── RecentTransactions.tsx # Transaksi terakhir
│   │   │   ├── Rings.tsx              # SVG cincin (satu atau beberapa)
│   │   │   └── SectionHeader.tsx      # judul bagian + tautan
│   │   ├── store/
│   │   │   ├── dashboardStore.ts (+ dashboardStore.test.ts)
│   │   │   └── uiStore.ts              # + toast (dengan aksi opsional), showToast, dismissToast (tidak dipersist)
│   │   ├── dashboardMetrics.ts (+ dashboardMetrics.test.ts)  # buildDashboardView
│   │   ├── globalSearch.ts (+ globalSearch.test.ts)          # searchEverything
│   │   ├── notifications.ts (+ notifications.test.ts)        # buildNotifications
│   │   ├── DashboardPage.tsx
│   │   └── types.ts
│   ├── projects/ProjectsPage.tsx
│   ├── finance/FinancePage.tsx
│   ├── tasks/TasksPage.tsx
│   ├── analytics/AnalyticsPage.tsx
│   └── settings/
│       ├── SettingsPage.tsx
│       ├── BackupCard.tsx (+ test)      # Cadangan data: buat, pulihkan, urungkan
│       └── backupFormat.ts (+ test)     # serializeBackup, parseBackup
├── shared/
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── DataFeedback.tsx    # loading/error state semua halaman
│   │   ├── ToastHost.tsx       # toast global (sukses/gagal)
│   │   ├── formStyles.ts        # inputClass, selectClass, labelClass, pageContainerClass
│   │   └── uiStyles.ts          # ring fokus, pil, tombol lingkaran, tautan, popover, checkbox
│   ├── utils/
│   │   ├── formatRupiah.ts (+ test)  # formatRupiah, formatCompact ("4,7 jt")
│   │   └── dateHelpers.ts (+ test)   # formatDate, formatDayMonth, formatLongDate, formatMonthName,
│   │                                 # getMonthShort, getMonthLabel, getGreeting (locale id, "Agu")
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
    ├── db.ts                    # wrapper tauri-plugin-sql (baca + CRUD), memilih SQLite atau webDb
    ├── webDb.ts (+ test)        # adapter localStorage untuk mode web
    └── backup.ts (+ test)       # saveBackup, openBackup, restoreBackup (Tauri atau browser)
src-tauri/src/backup.rs          # perintah save_backup, open_backup, restore_backup (+ test)
```

**Catatan:**
- `PlaceholderPage.tsx` dan `dashboardData.ts` (mock) sudah dihapus.
- `api/db.ts` memakai `tauri-plugin-sql` langsung, bukan `invoke`; `api/backup.ts` memakai `invoke` ke `backup.rs`.
- Form memakai controlled React state + validasi manual (tidak ada React Hook Form/Zod).
- Ikon: sumber `assets/icon.svg` → `assets/icon.png` → `npx tauri icon` ke `src-tauri/icons/`; metadata `src-tauri/Cargo.toml`: package `flowspace` 1.1.0, description & authors FlowSpace.
- `routes.tsx` merender `Sidebar` + `Suspense` route lazy + `ToastHost` global.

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
| **Width** | Terbuka **200px**, menciut **72px** (ikon saja); kartu putih mengambang dengan jarak 16px |
| **Nav items** | Dashboard `/`, Proyek `/projects`, Keuangan `/finance`, Tugas `/todos`, Analitik `/analytics`; Pengaturan `/settings` di bawah |
| **Proyek aktif** | nama proyek aktif dari `dashboardStore` (maks 5), tautan ke `/projects`, disembunyikan saat ciut |
| **Tombol ciut** | lingkaran 24px di tepi kanan; tampil saat hover atau fokus, selalu tampil saat ciut |

### 3.2 TopBar
- Sapaan `getGreeting()` + nama depan, tanggal `formatLongDate()`.
- Satu state `openMenu`: `create`, `search`, `notifications`, atau `null`; Esc dan klik di luar menutup.
- **Buat baru**: tautan ke `/projects`, `/finance`, `/todos`.
- **Cari**: panel dengan input + hasil `searchEverything()` (maks 8). Shortcut `/` membuka dan memfokuskan input.
- **Notifikasi**: `buildNotifications()`; titik `--notice` bila ada isi.
- **Avatar**: inisial `profileName`, tautan ke `/settings`.

### 3.3 Komponen kartu Dashboard
| Komponen | Props | Detail |
|---|---|---|
| `SummaryCard` | `data: SummaryData` | tugas selesai/total, proyek aktif, Terbuka/Penting/Terlambat |
| `ProgressCard` | `data: ProgressData` | persen `tasks`, `budget`, `projects`; cincin digambar penuh bila > 100; tautan `/analytics` |
| `UpcomingTasks` | `total`, `tasks: UpcomingTask[]`, `onComplete(id)` | checkbox per baris, state kosong |
| `OverdueTasks` | `total`, `tasks: OverdueTask[]`, `onComplete(id)`, `onAdd(...)` | grid 3 kolom: maks 2 kartu + `AddTaskCard`; state kosong memakai 2 kolom |
| `AddTaskCard` | `onAdd(title, priority, deadline): Promise<boolean>` | form judul, tenggat (default hari ini), prioritas; tertutup hanya bila berhasil disimpan; Esc membatalkan |
| `ActiveProjects` | `projects: DashboardProject[]` | maks 2 kartu gelap, cincin `done/total`, state kosong |
| `RecentTransactions` | `transactions: RecentTransaction[]` | 3 transaksi terbaru; dipakai di Dashboard dan Analitik |

### 3.4 CashflowChart
| Aspect | Detail |
|--------|--------|
| **Props** | `cashflow: ChartPoint[]`, `balance: BalanceData` |
| **Chart** | Recharts `LineChart` kurva `bumpX`: Masuk `--accent-primary`, Keluar `--border-strong`, tanpa animasi |
| **Sumbu** | X: bulan (`Jul`…`Des`), bulan berjalan memakai pil gelap; Y tersembunyi, garis bantu dari `gridTicks(max)` (1/2/5 × 10ⁿ) |
| **Label** | nilai pemasukan bulan berjalan (`formatCompact`) di atas titik terakhir |
| **Tooltip** | bulan, Masuk & Keluar format Rupiah |
| **Aksesibilitas** | grafik `aria-hidden`, data yang sama tersedia sebagai daftar `sr-only` |
| **Dipakai di** | Dashboard dan Analitik |

### 3.5 State, feedback, dan logika murni
- `DataFeedback` (`hasData: boolean`) membaca `dashboardStore.loading/error`: `role="status"` "Memuat data..." saat fetch awal tanpa data, atau `role="alert"` "Data gagal dimuat: {error}". Dipasang di semua halaman.
- `ToastHost` membaca `uiStore.toast` (`{ id, message, tone, action? }`). `showToast(message, tone?, action?)` auto-hilang 3 detik, atau 7 detik bila ada `action: { label, run }`; dirender sekali di `routes.tsx`.
- Menyelesaikan tugas di Dashboard memanggil `updateTask(..., status: "done")` dan menampilkan toast dengan aksi "Urungkan" yang mengembalikan status semula.
- `buildNotifications({ metrics, projectsSummary, tasks, today? })` → `{ id, title, detail, to, tone }[]`: tenggat tugas belum selesai & proyek aktif dengan selisih hari ≤ 7 (termasuk terlambat), paling mendesak dulu; plus peringatan bila `expenseThisMonth > incomeThisMonth`.
- `searchEverything(query, { projects, transactions, tasks }, limit = 8)` → `{ id, group, label, meta, to }[]`, `group` = Proyek/Keuangan/Tugas; tidak peka huruf besar, query kosong → `[]`.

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
`buildDashboardView({ metrics, projectsSummary, cashflowData, tasks, transactions, today? })` mengembalikan `DashboardView`:

| Field | Isi |
|---|---|
| `summary` | `doneTasks`, `totalTasks`, `activeProjects`, `openTasks`, `importantTasks`, `overdueTasks` |
| `progress` | persen `tasks`, `budget` (pengeluaran/pemasukan bulan ini, bisa > 100; 100 bila ada pengeluaran tanpa pemasukan), `projects` (rata-rata proyek aktif) |
| `cashflow` | `{ month, income, expense }[]`, nama bulan Indonesia 3 huruf |
| `balance` | nama bulan berjalan dan pemasukan − pengeluaran |
| `upcoming` | `total` dan maks 4 tugas terbuka dengan tenggat ≥ hari ini, terdekat dulu |
| `overdue` | `total` dan maks 2 tugas terbuka dengan tenggat < hari ini, paling lama dulu, `daysLate` |
| `projects` | maks 2 proyek aktif: tenggat, `done`/`total`, tugas berikutnya, teks anggaran |
| `transactions` | 3 transaksi terbaru |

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
Recursive CTE identik dengan desain awal: 6 bulan (`-5 months` s/d bulan berjalan), `income`/`expense` per bulan. Label `CashflowPoint.label` diisi `getMonthLabel()`; chart memakai `getMonthShort()` lewat `buildDashboardView`. Keduanya locale `id`.

### 4.4 Query CRUD
- `projects.ts`: `getAll`, `getMetrics`, `getProjectsSummary`, `insert`, `update`, `deleteTasks` (`UPDATE tasks SET project_id = NULL WHERE project_id = $1`), `deleteTransactions` (idem), `delete`, `exportAll`.
- `tasks.ts`: `getAll` (JOIN projects, urut belum selesai → deadline → created_at), `getOpenCount`, `insert`, `update`, `delete`, `exportAll`.
- `transactions.ts`: `getCashflowData`, `getAll` (JOIN projects, urut tanggal terbaru), `insert`, `update`, `delete`, `exportAll`.
- `exportAll` membaca semua kolom dengan nama camelCase untuk file cadangan. Penulisan kembali ada di `src-tauri/src/backup.rs` (placeholder `?`).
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
6. **Cadangan**: `saveBackup()` membaca semua baris (`exportAll` di tiap query builder), memastikan hasilnya bisa dibaca `parseBackup()`, lalu `save_backup` membuka dialog dan menulis file (file sementara + ganti nama).
7. **Pemulihan**: `open_backup` → `parseBackup()` → konfirmasi → `restore_backup` menulis salinan data sekarang ke `cadangan/` di folder data, lalu mengganti isi tiga tabel dalam satu transaksi → `fetchAll()`. Di mode web, salinan ditulis ke key `flowspace-web-db-v1-sebelum-pulihkan` sebelum data diganti, lalu juga diunduh.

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
| `@fontsource-variable/inter` | 5.3.2 |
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

**Tidak dipasang** (tidak dipakai): `react-hook-form`, `zod`, `@hookform/resolvers`, `plugin-dialog` (mengganti `window.confirm`, lihat `CONTEXT.md`), `plugin-fs`, `plugin-opener`.

Crate Rust di luar scaffold: `tauri-plugin-sql` 2, `sqlx` 0.9.1 (versi yang sama dengan plugin SQL, untuk transaksi pemulihan), `rfd` 0.18 (dialog file).

---

## 7. Testing Plan

Target: **>50% coverage** untuk store dan utils.

File tes (64 tes, 12 file):
- `src/features/dashboard/store/dashboardStore.test.ts` — `fetchAll()` memanggil 5 query & mengisi state, `reset()`, error handling.
- `src/features/dashboard/dashboardMetrics.test.ts` — `buildDashboardView()` (ringkasan, progres, sisa uang, tenggat berikutnya, terlambat, proyek, transaksi, anggaran terlampaui, data kosong).
- `src/features/dashboard/globalSearch.test.ts` — `searchEverything()` query kosong, pencocokan proyek/transaksi/tugas, limit hasil.
- `src/features/dashboard/notifications.test.ts` — `buildNotifications()` tenggat dekat/terlambat, urutan, abaikan tugas selesai/jauh, pengeluaran melebihi pemasukan.
- `src/features/dashboard/components/CashflowChart.test.ts` — `gridTicks()` memilih garis bantu bulat.
- `src/api/webDb.test.ts` — adapter localStorage: seed, CRUD, reset.
- `src/features/settings/backupFormat.test.ts` — bolak-balik simpan/baca, file rusak atau asing, baris tidak sah, tahun salah ketik, tautan proyek yang hilang.
- `src/api/backup.test.ts` — mode web (unduh, pulihkan, kembali, penyimpanan penuh, unduhan diblokir, huruf rusak) dan pemanggilan perintah desktop.
- `src/features/settings/BackupCard.test.tsx` — tanggal cadangan, konfirmasi, urungkan, pesan error.
- `src-tauri/src/backup.rs` (`cargo test --lib`, 5 tes) — penggantian isi database, rollback saat satu baris ditolak, penulisan file, huruf rusak, lokasi salinan.
- `src/shared/utils/formatRupiah.test.ts` — format Rupiah positif/0/negatif, `formatCompact`.
- `src/shared/utils/dateHelpers.test.ts` — format tanggal Indonesia, input tidak sah, sapaan per jam.
- `src/app/App.test.tsx` — render Dashboard dengan data, selesaikan tugas + urungkan, selesaikan tugas terlambat, tambah tugas (berhasil & gagal), render Proyek/Keuangan/Tugas, navigasi sidebar + ciut, pencarian + klik hasil, shortcut `/` & Esc, notifikasi + navigasi, error state, loading state, toast simpan proyek.

Coverage terakhir: statements **78,84%** (branches 67,25%, functions 79,13%, lines 78,53%).
Tidak dites otomatis: komponen presentational murni, CRUD UI end-to-end lengkap (diuji manual di aplikasi release), migrasi (diverifikasi manual dengan DB baru).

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
| 20 | `npm run tauri build` → `FlowSpace_1.1.0_x64_en-US.msi` & `FlowSpace_1.1.0_x64-setup.exe` | ✅ |
| 21 | V01: ikon FlowSpace (`assets/icon.svg` → `icon.png` → `npx tauri icon`) + metadata Cargo/versi 1.1.0 | ✅ |
| 22 | V02–V04: quick-add ordering, DataFeedback, ToastHost, search global, kalender multi-bulan, notifikasi lonceng | ✅ |
| 23 | V05: mode web (localStorage) | ✅ |
| 24 | V06: desain clean di semua halaman, bahasa Indonesia, font Inter dibundel | ✅ |
| 25 | Build ulang installer dengan desain clean | ✅ |
| 26 | V07: cadangan dan pemulihan data | ✅ |

---

## Decisions Recorded in This Spec

| # | Decision | Value |
|---|----------|-------|
| 1 | Sidebar widths | Open **200px**, Collapsed **72px** |
| 2 | Sidebar state & profil | `useUIStore` + `persist` (key `flowspace-ui`) |
| 3 | Seed data | Runs **once** via `003_seed.sql` |
| 4 | Query layer | `api/db.ts` + query builder per tabel (tanpa SQL inline di komponen) |
| 5 | Tauri SQL | `tauri-plugin-sql` langsung; `invoke` hanya untuk cadangan data |
| 6 | Currency | INTEGER Rupiah, tampil via `formatRupiah()` |
| 7 | Theme | Terang saja, acuan `design/flowspace-clean.png`, token channel RGB di `src/index.css`, label Indonesia |
| 8 | Dashboard data | `dashboardStore` + `buildDashboardView()` view model |
| 9 | CRUD | Full CRUD Projects/Transactions/Tasks; refresh via `fetchAll()` |
| 10 | Hapus proyek | Unlink `project_id` manual sebelum delete (FK pragma tidak aktif) |
| 11 | Form | Controlled state + validasi manual (tanpa RHF/Zod) |
| 12 | Installer | `productName: FlowSpace`, identifier `com.flowspace.desktop` |
| 13 | Test scope | Store + utils + view model + search/notifications + garis bantu grafik + adapter web + App integration test |
| 14 | Ikon & metadata | Sumber `assets/icon.svg`/`icon.png`; Cargo package `flowspace`; versi `1.1.0` di package.json, Cargo.toml, tauri.conf.json |
| 15 | Feedback & state | `DataFeedback` di semua halaman; `ToastHost` global via `uiStore.toast` (auto-hilang 3 detik, 7 detik bila ada aksi) |
| 16 | Search & notifikasi | Logika murni di `globalSearch.ts` dan `notifications.ts` (mudah dites); data dari `dashboardStore` (SQLite) |
