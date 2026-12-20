# FlowSpace Desktop - PRD

## Product Overview

**FlowSpace Desktop** adalah dashboard pribadi offline-first untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop Windows.

- **Target User**: Satu orang (pribadi)
- **Platform**: Windows (installer MSI / NSIS)
- **Architecture**: Offline penuh, data lokal SQLite
- **Tech Stack**: Tauri 2 + React 19 + TypeScript + Vite 8 + Tailwind CSS 3 + Zustand 4 + React Router v6 + Recharts 2 + date-fns 3 + lucide-react + Biome 2 + Vitest

> Status: semua halaman pada tabel di bawah sudah diimplementasikan dengan data SQLite. Acuan visual UI: `UI.jpg` (tema gelap near-black, aksen oranye `#ff4f2a`, label UI bahasa Inggris).
> Rilis 1.1.0 menambahkan ikon & metadata FlowSpace, perbaikan UX/state (quick-add, loading/error, toast), search global TopBar, kalender multi-bulan, dan notifikasi lonceng.
> Mode web (V05): di browser biasa data disimpan di `localStorage` (`flowspace-web-db-v1`) lewat `src/api/webDb.ts` dengan seed contoh; jalankan `npm run dev:web`. Di Tauri tetap SQLite.

---

## Scope (v1.0 — terimplementasi)

| Page | Route | Isi | Status |
|------|-------|-----|--------|
| **Dashboard** | `/` | TopBar, 3 kartu ringkasan, ProjectCard list, CashflowChart + Finance Budget, TodoList, UpcomingDeadlines, BudgetMeter | ✅ |
| **Projects** | `/projects` | List kartu proyek + Create / Edit / Delete | ✅ |
| **Finances** | `/finance` | Ringkasan bulan berjalan + list transaksi + Create / Edit / Delete | ✅ |
| **Tasks & To-Do** | `/todos` | List tugas + toggle selesai + Create / Edit / Delete | ✅ |
| **Analytics** | `/analytics` | Total 6 bulan, task completion, grafik cashflow, pengeluaran per kategori, progress proyek | ✅ |
| **Settings** | `/settings` | Profil (nama, plan label) + info data lokal | ✅ |

### Belum Ada (Post-MVP)

- CSV import transaksi
- Backup/restore database
- Kategori custom
- Sort/filter/pagination daftar transaksi atau tugas
- Drag-drop urutan tugas / Kanban
- CI/CD, tes E2E CRUD otomatis, code-sign installer

> Sudah ada sejak v1.1: search global TopBar, notifikasi lonceng (deadline dekat/overdue & over budget), kalender multi-bulan, loading/error state, toast.

---

## UI/UX Specification

### Layout
- Jendela desktop 1280×800 (`src-tauri/tauri.conf.json`), title **FlowSpace**.
- Sidebar kiri tetap, collapsible: **280px** terbuka ↔ **72px** menciut (ikon saja), tersimpan di `localStorage`.
- Navigasi (6 item, English): Dashboard, Projects, Finances, Tasks & To-Do, Analytics, Settings.
- Footer sidebar: kartu profil (nama + plan) yang bisa diklik ke Settings.
- Area konten `flex-1` dengan scroll vertikal.
- Halaman Dashboard memakai TopBar: sapaan "Good morning, {nama}!", tanggal hari ini, search box global (cari proyek/transaksi/tugas dari data SQLite, maks 8 hasil, klik membuka halaman terkait, shortcut `/` fokus dan Esc menutup hasil), ikon Bell dengan dropdown notifikasi (deadline tugas/proyek ≤ 7 hari termasuk overdue + status over budget bulan ini), ikon Calendar → `/`, tombol **Create Now** (dropdown ke New Project / New Transaction / New Task).

### Dashboard Sections (mengikuti `UI.jpg`)
1. **Top Row – Quick Summary Metrics** (grid 3 kartu):
   - **Active Projects**: jumlah proyek aktif, label "Ongoing", "{n} upcoming milestones", ProgressRing rata-rata progress proyek aktif.
   - **Today's Tasks**: jumlah tugas selesai / total, label "Completed", "{n} pending urgent" (prioritas `tinggi` belum selesai), ProgressRing persentase selesai.
   - **Financial Health**: net bulan ini (`income - expense`), perubahan % vs bulan sebelumnya, sparkline 6 bulan, Income & Expenses bulan ini.
2. **Projects & Finances**:
   - **Current Projects**: maksimal 3 proyek aktif; tiap kartu: nama, progress bar + %, milestone (tugas terbuka terdekat), due date.
   - **Cashflow & Budgeting**: AreaChart Income vs Expenses 6 bulan (label bulan English: Jul–Dec) + tooltip Rupiah; panel kanan Finance budget (net bulan ini, % expense/income) + 3 transaksi terbaru.
3. **Smart To-Do List & Productivity** (grid 3 kolom):
   - **Your To-Do List**: filter All / High Priority / Projects / Personal, maksimal 5 baris, checkbox toggle (persist ke SQLite), quick add dengan pilihan prioritas Low/Medium/High.
   - **Upcoming Deadlines**: kalender dengan navigasi bulan sebelumnya/berikutnya, hari dengan event (deadline tugas belum selesai / proyek aktif) bergaris bawah, klik tanggal memilih hari.
   - **Financial Budget Meter**: Monthly Expenses / Income, progress bar, persentase, status "On Track"/"Over Budget", top 3 kategori pengeluaran bulan ini + Remaining.

### Halaman Lain
- **Projects**: form (nama, status Active/Completed/Stopped, start date, deadline, total budget, warna dari palette, deskripsi), kartu proyek menampilkan progress dari task, budget terpakai/total, deadline, tombol Edit/Delete (dengan konfirmasi).
- **Finances**: 3 kartu ringkasan (Income, Expenses, Net bulan ini); form transaksi (date, description, type Expense/Income, amount, category sesuai tipe, project opsional, notes); list dengan badge Income/Expense, edit/delete.
- **Tasks & To-Do**: form tugas (title, project opsional/Personal, status To Do/In Progress/Done, priority Low/Medium/High, deadline opsional, description); list dengan checkbox, status, badge prioritas, edit/delete.
- **Analytics**: kartu Income/Expenses/Net 6 bulan + Task completion; CashflowChart; Expenses by Category (bulan berjalan); Project Progress.
- **Settings**: form profil (Display name, Plan label) — tersimpan permanen via `uiStore` persist; About & Local Data (nama app, storage, jumlah projects/tasks/transactions dari SQLite).
- **Feedback & state (v1.1)**: setiap halaman menampilkan `Loading data...` saat pengambilan awal dan banner `Failed to load data: ...` bila query gagal; simpan/hapus menampilkan toast singkat (auto-hilang 3 detik, role status/alert, bisa ditutup).
- **Ikon & identitas (v1.1)**: ikon FlowSpace (kotak gelap + huruf F oranye) di `src-tauri/icons/`; metadata Cargo `name = "flowspace"`, versi 1.1.0, `description`, `authors`.

### Theme (Dark Only) — nilai aktual `src/index.css`
| Token | Value | Usage |
|-------|-------|-------|
| `--bg-primary` | #0b0c0e | Page background |
| `--bg-surface` | #131416 | Cards, sidebar, input |
| `--bg-elevated` | #1d1e22 | Hover, dropdown, tag netral |
| `--fg-primary` | #f2f3f5 | Primary text |
| `--fg-secondary` | #8b8d96 | Muted text |
| `--accent-primary` | #ff4f2a | Primary actions, highlight, chart income |
| `--accent-hover` | #ff6a48 | Hover, gradient |
| `--border-default` | #24252a | Borders, dividers |
| `--status-success` | #34c759 | Income, sukses |
| `--status-warning` | #ff9f43 | Warning |
| `--status-danger` | #ff5a3c | Danger, expenses, error |
| `--status-info` | #4c9aff | Info |

- Chart expenses memakai `#b83a1d` (aksen gelap).
- **Font**: `"Inter", "Segoe UI", system-ui, -apple-system, sans-serif`.
- **Bahasa UI**: English; format uang Rupiah (`Rp 1.250.000`).
- **Bentuk**: kartu `rounded-xl`/`rounded-lg`, border tipis, aksen glow oranye halus di kartu ringkasan.

### Component States
Semua elemen interaktif: default, hover, focus-visible (ring `accent-primary`), active, disabled.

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
  amount INTEGER NOT NULL,  -- positive number (Rupiah, tanpa desimal)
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

### Catatan Implementasi Data
- Hapus proyek: aplikasi menjalankan `UPDATE tasks/transactions SET project_id = NULL` lalu `DELETE FROM projects` karena SQLite `PRAGMA foreign_keys` tidak diaktifkan per koneksi.
- ID baru memakai `crypto.randomUUID()`.

---

## Feature Specifications

### F1: Dashboard
- `providers.tsx` memanggil `dashboardStore.fetchAll()` saat mount.
- `buildDashboardView()` (`src/features/dashboard/dashboardMetrics.ts`) mengubah data store menjadi view model Dashboard.
- Checkbox to-do dan quick add langsung menulis ke SQLite lalu `fetchAll()`.
- Batasan: quick add tugas tanpa deadline dari Dashboard tersimpan dan menambah count, tetapi tidak muncul di 5 baris teratas To-Do List (maksimal 5 baris).

### F2: Projects
- Form validasi manual: nama, start date, deadline wajib; budget ≥ 0.
- Edit mempertahankan `description` dan `startDate` dari data proyek.
- Status workflow bebas lewat select (Active/Completed/Stopped).
- Progress = persentase tugas `done`; budget terpakai = total transaksi `pengeluaran` tertaut proyek.

### F3: Finances
- Form manual: Tanggal, Deskripsi, Jumlah, Tipe, Kategori (berubah sesuai tipe), Catatan, Project (opsional).
- Validasi: amount > 0, date/description/category wajib.
- List transaksi urut tanggal terbaru; edit/delete dengan konfirmasi.
- CSV import belum tersedia.

### F4: Tasks & To-Do
- Form: title (wajib), project (opsional), status, priority, deadline, description.
- Quick add dari Dashboard: title + priority, status `todo`, tanpa deadline, tanpa proyek (Personal).
- Toggle selesai dari list Tasks maupun TodoList Dashboard.

### F5: Analytics
- Total income/expenses/net 6 bulan dari `cashflowData`.
- Expenses by Category bulan berjalan dari transaksi `pengeluaran`.
- Project Progress dari `projectsSummary`.

### F6: Settings
- Profil (display name, plan label) disimpan di key `localStorage` `flowspace-ui`; langsung memperbarui sidebar dan sapaan Dashboard.
- Info lokal: versi app, storage SQLite, jumlah baris data aktual.

---

## Technical Architecture

### Project Structure (aktual)
```
src/
├── app/
│   ├── main.tsx
│   ├── App.tsx              # BrowserRouter + Providers
│   ├── routes.tsx           # Sidebar + 6 route lazy-loaded
│   ├── providers.tsx        # fetchAll() saat mount
│   └── App.test.tsx
├── api/
│   └── db.ts                # getMetrics, getProjectsSummary, getCashflowData,
│                            # getTasks, getTransactions, create/update/delete*
├── db/
│   ├── connection.ts        # Database.load('sqlite:flowspace.db') (cache)
│   ├── migrations/          # 001_init.sql, 002_add_indexes.sql, 003_seed.sql
│   └── queries/             # projects.ts, tasks.ts, transactions.ts
├── features/
│   ├── dashboard/
│   │   ├── components/      # Sidebar, TopBar, MetricCard, SummaryMetrics, ProgressRing,
│   │   │                    # ProjectCard, ProjectCardList, CashflowChart, TodoList,
│   │   │                    # UpcomingDeadlines, BudgetMeter
│   │   ├── hooks/           # useDashboardMetrics, useProjectsSummary
│   │   ├── store/           # dashboardStore.ts, uiStore.ts (+ tests)
│   │   ├── dashboardMetrics.ts (+ test)  # buildDashboardView
│   │   ├── DashboardPage.tsx
│   │   └── types.ts
│   ├── projects/ProjectsPage.tsx
│   ├── finance/FinancePage.tsx
│   ├── tasks/TasksPage.tsx
│   ├── analytics/AnalyticsPage.tsx
│   └── settings/SettingsPage.tsx
└── shared/
    ├── components/          # Button, Card, Badge, formStyles
    ├── utils/               # formatRupiah.ts, dateHelpers.ts (+ tests)
    ├── types/               # common.ts, enums.ts
    └── constants/           # categories.ts, colors.ts
```

### State Management (Zustand)
- `dashboardStore`: `metrics`, `projectsSummary`, `cashflowData`, `tasks`, `transactions`, `loading`, `error`, `fetchAll()`, `reset()`. Tidak dipersist.
- `uiStore` (persist `flowspace-ui`): `isCollapsed`, `profileName`, `profilePlan`, `toggleSidebar`, `setSidebarCollapsed`, `setProfile`, `toast`, `showToast`, `dismissToast`. Hanya preferensi UI yang dipersist (toast tidak).
- Notifikasi dihitung di `notifications.ts` (`buildNotifications`), pencarian di `globalSearch.ts` (`searchEverything`); kalender memakai `calendarEventDates` (tanggal ISO) dari `buildDashboardView`.
- Data diambil lewat `tauri-plugin-sql` langsung di `api/db.ts` (tanpa `invoke` custom).

### Migration Strategy
- File: `src/db/migrations/001_init.sql`, `002_add_indexes.sql`, `003_seed.sql`.
- Didaftarkan lewat `add_migrations` di `src-tauri/src/lib.rs`, jalan otomatis saat app start dan dicatat di tabel `_sqlx_migrations` (bawaan plugin).
- Seed jalan sekali; restart tidak menggandakan data.

---

## Acceptance Criteria (v1.0)

### UI & Fitur
- [x] Sidebar 6 item (English), collapsible 280px/72px, active state, collapse tersimpan
- [x] Dashboard menampilkan 3 kartu ringkasan, proyek aktif, grafik cashflow 6 bulan, to-do interaktif, kalender deadline, budget meter
- [x] Projects, Finances, Tasks & To-Do: CRUD penuh tersimpan ke SQLite
- [x] Analytics menampilkan grafik & ringkasan dari SQLite
- [x] Settings menyimpan profil dan menampilkan info data lokal
- [x] Format uang Rupiah konsisten

### Database
- [x] 3 tabel terbuat via migration files + indeks
- [x] Seed data contoh (4 proyek, 15 tugas, 36 transaksi, 6 bulan)
- [x] Hapus proyek membersihkan `project_id` di tasks/transactions

### Build & Config
- [x] `npm run tauri build` menghasilkan installer `FlowSpace_1.1.0_x64_en-US.msi` & `FlowSpace_1.1.0_x64-setup.exe`
- [x] Biome pass (`npm run lint`)
- [x] TypeScript strict pass (`npx tsc --noEmit`, tanpa `any`)
- [x] Vitest + RTL: 34 tes lolos (8 file); coverage statements 73,59%

### Acceptance Criteria (v1.1)
- [x] Ikon FlowSpace terpasang di jendela/taskbar/installer; metadata Cargo bukan bawaan scaffold
- [x] Quick-add Dashboard langsung tampil di To-Do List
- [x] Loading state, error state, dan toast simpan/hapus ada di semua halaman
- [x] Search global TopBar mencocokkan proyek/transaksi/tugas dari SQLite; `/` fokus, Esc menutup
- [x] Kalender bisa pindah bulan dan menandai event di bulan yang tepat
- [x] Lonceng menampilkan deadline ≤ 7 hari (termasuk overdue) dan over budget; klik membuka halaman terkait

---

## Post-MVP Roadmap

| Phase | Features |
|-------|----------|
| **v1.1** ✅ | Ikon & metadata, quick-add fix, loading/error/toast, search global, kalender multi-bulan, notifikasi |
| **v1.2** | CSV import transaksi, sort/filter/pagination, backup/restore database, kategori custom |
| **v1.3** | Drag-drop to-do / Kanban, export laporan, CI/CD, tes E2E CRUD, code-sign installer |
| **v2.0** | Sinkronisasi cloud (opsional), plugin, mobile |

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Tauri 2 API changes | Low | High | Pin versions, test early |
| SQLite performance large data | Low | Medium | Indexes, pagination (nanti), virtual list |
| Foreign key tidak aktif di SQLite | Medium | Medium | Bersihkan `project_id` manual di `deleteProject` |
| CSV parsing edge cases | Medium | Medium | Belum diimplementasikan (post-MVP) |
| Windows-only path issues | Low | Low | Uji di Windows target |

---

## Definition of Done (per feature)
- TypeScript strict, no `any`
- Biome clean
- Unit tests untuk logic (store, dashboardMetrics, utils)
- Component/app test untuk alur UI kritis
- Manual QA checklist passed
- Dokumen (`README.md`, `PRD.md`, `SPEC.md`, `CONTEXT.md`, `TICKETS.md`) sinkron dengan implementasi
