# FlowSpace Desktop - PRD

## Product Overview

**FlowSpace Desktop** adalah dashboard pribadi offline-first untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop Windows.

- **Target User**: Satu orang (pribadi)
- **Platform**: Windows (installer MSI / NSIS)
- **Architecture**: Offline penuh, data lokal SQLite
- **Tech Stack**: Tauri 2 + React 19 + TypeScript + Vite 8 + Tailwind CSS 3 + Zustand 4 + React Router v6 + Recharts 2 + date-fns 3 + lucide-react + Biome 2 + Vitest

> Status: semua halaman pada tabel di bawah sudah diimplementasikan dengan data SQLite. Acuan visual UI: `design/flowspace-clean.png` (tema terang monokrom, label UI bahasa Indonesia).
> Rilis 1.1.0 menambahkan ikon & metadata FlowSpace, perbaikan UX/state (quick-add, loading/error, toast), search global TopBar, kalender multi-bulan, dan notifikasi lonceng. Desain clean (V06, belum dirilis) mengganti kalender dengan daftar Tenggat berikutnya dan Perlu dikejar.
> Mode web (V05): di browser biasa data disimpan di `localStorage` (`flowspace-web-db-v1`) lewat `src/api/webDb.ts` dengan seed contoh; jalankan `npm run dev:web`. Di Tauri tetap SQLite.

---

## Scope (v1.0 — terimplementasi)

| Page | Route | Isi | Status |
|------|-------|-----|--------|
| **Dashboard** | `/` | TopBar, Ringkasan, Arus kas, Progres, Tenggat berikutnya, Perlu dikejar + Tambah tugas, Proyek berjalan, Transaksi terakhir | ✅ |
| **Proyek** | `/projects` | List kartu proyek + Create / Edit / Delete | ✅ |
| **Keuangan** | `/finance` | Ringkasan bulan berjalan + list transaksi + Create / Edit / Delete | ✅ |
| **Tugas** | `/todos` | List tugas + toggle selesai + Create / Edit / Delete | ✅ |
| **Analitik** | `/analytics` | Total 6 bulan, task completion, grafik cashflow, pengeluaran per kategori, progress proyek | ✅ |
| **Pengaturan** | `/settings` | Profil (nama, label paket), cadangan data, info data lokal | ✅ |

### Belum Ada (Post-MVP)

- CSV import transaksi
- Kategori custom
- Sort/filter/pagination daftar transaksi atau tugas
- Drag-drop urutan tugas / Kanban
- CI/CD, tes E2E CRUD otomatis, code-sign installer

> Sudah ada sejak v1.1: search global TopBar, notifikasi lonceng (tenggat dekat/terlambat & pengeluaran melebihi pemasukan), loading/error state, toast.

---

## UI/UX Specification

### Layout
- Jendela desktop 1280×800 (`src-tauri/tauri.conf.json`), title **FlowSpace**. Dashboard muat tanpa scroll pada ukuran ini.
- Latar abu-abu lembut (`src/assets/latar.svg`), jarak antar kartu 16px.
- Sidebar mengambang berupa kartu putih, collapsible: **200px** terbuka ↔ **72px** menciut (ikon saja), tersimpan di `localStorage`. Tombol ciut muncul di tepi sidebar saat kursor di atasnya atau saat difokus.
- Isi sidebar: logo F hitam + FlowSpace; Dashboard, Proyek, Keuangan, Tugas, Analitik; daftar Proyek aktif (maks 5); Pengaturan di bawah.
- Area konten `flex-1` dengan scroll vertikal. Mulai lebar 1180px kartu tersusun seperti desain; di bawahnya kartu bertumpuk.

### TopBar Dashboard
- Sapaan sesuai jam ("Selamat pagi/siang/sore/malam, {nama}!") dan tanggal panjang ("Rabu, 23 Desember 2026").
- **Buat baru**: menu ke Proyek baru, Transaksi baru, Tugas baru.
- **Cari**: panel pencarian proyek/transaksi/tugas (maks 8 hasil, klik membuka halaman terkait); shortcut `/` membuka, Esc atau klik di luar menutup.
- **Notifikasi**: tenggat tugas/proyek ≤ 7 hari termasuk terlambat, dan pengeluaran melebihi pemasukan; titik oranye saat ada isinya.
- **Avatar** inisial: tautan ke Pengaturan.

### Bagian Dashboard (mengikuti `design/flowspace-clean.png`)
1. **Ringkasan** (kartu gelap): tugas selesai dari total, jumlah proyek aktif, serta Terbuka, Penting (prioritas tinggi belum selesai), dan Terlambat.
2. **Arus kas**: garis Masuk dan Keluar 6 bulan, label nilai pemasukan dan penanda bulan berjalan, sisa uang bulan ini, tooltip Rupiah.
3. **Progres**: tiga cincin, yaitu Tugas (selesai/total), Anggaran (pengeluaran/pemasukan bulan ini), Proyek (rata-rata progres proyek aktif); tombol Lihat analitik.
4. **Tenggat berikutnya**: 4 tugas terbuka dengan tenggat terdekat mulai hari ini, checkbox untuk menyelesaikan, jumlah total.
5. **Perlu dikejar**: jumlah tugas terlambat dan 2 yang paling lama, tombol Selesai; kartu **Tambah tugas** yang berubah menjadi form singkat.
6. **Proyek berjalan**: 2 proyek aktif dengan tenggat terdekat: rasio tugas, tugas berikutnya, anggaran terpakai.
7. **Transaksi terakhir**: 3 transaksi terbaru dan tautan ke Keuangan.

### Halaman Lain
- **Proyek**: form (nama, status Aktif/Selesai/Dihentikan, tanggal mulai, tenggat, total anggaran, warna dari palette, deskripsi), kartu proyek dengan progres dari tugas, anggaran terpakai/total, tenggat, tombol Ubah/Hapus (dengan konfirmasi).
- **Keuangan**: 3 kartu ringkasan (Pemasukan, Pengeluaran, Sisa bulan ini); form transaksi (tanggal, deskripsi, jenis, jumlah, kategori sesuai jenis, proyek opsional, catatan); daftar dengan badge Pemasukan/Pengeluaran, ubah/hapus.
- **Tugas**: form (judul, proyek opsional/Pribadi, status Belum mulai/Dikerjakan/Selesai, prioritas Rendah/Sedang/Tinggi, tenggat opsional, deskripsi); daftar dengan checkbox, status, badge prioritas, ubah/hapus.
- **Analitik**: Pemasukan/Pengeluaran/Sisa 6 bulan + Tugas selesai; Arus kas; Transaksi terakhir; Pengeluaran per kategori (bulan berjalan); Progres proyek.
- **Pengaturan**: form profil (Nama tampilan, Label paket), tersimpan permanen via `uiStore` persist; Cadangan data (Buat cadangan, Pulihkan dari file, tanggal cadangan terakhir); Tentang dan data lokal (nama app, penyimpanan, jumlah proyek/tugas/transaksi).
- **Feedback & state**: setiap halaman menampilkan `Memuat data...` saat pengambilan awal dan `Data gagal dimuat: ...` bila query gagal; simpan/hapus menampilkan toast (3 detik, atau 7 detik bila ada tombol aksi).
- **Ikon & identitas**: ikon aplikasi (taskbar/installer) masih versi v1.1, kotak gelap + huruf F oranye di `src-tauri/icons/`; logo di dalam aplikasi berwarna hitam.

### Theme (terang saja), nilai aktual `src/index.css`
Token disimpan sebagai channel RGB (`--bg-primary: 222 222 225`) dan dipakai lewat `rgb(var(--token) / <alpha>)`.

| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-primary` | #DEDEE1 | Latar halaman |
| `--bg-surface` | #FFFFFF | Kartu, sidebar, panel |
| `--bg-elevated` | #EDEDEF | Kolom isian, jalur progres, hover, garis pemisah |
| `--fg-primary` | #1D1D1F | Teks utama |
| `--fg-secondary` | #56565C | Teks redup, cincin Anggaran |
| `--accent-primary` | #242426 | Kartu gelap, tombol utama, menu aktif, garis Masuk |
| `--accent-hover` | #3E3E42 | Hover tombol utama |
| `--accent-muted` | #BDBDC3 | Teks redup di kartu gelap, kotak Terbuka |
| `--border-default` | #C4C4C9 | Garis, avatar, kotak Penting |
| `--border-strong` | #9C9CA3 | Checkbox, garis Keluar, cincin Proyek |
| `--notice` | #FF4F2A | Titik notifikasi |
| `--status-success` | #1E6B3A | Pemasukan, prioritas rendah |
| `--status-warning` | #7A5200 | Prioritas sedang |
| `--status-danger` | #B93210 | Terlambat, pengeluaran, hapus, error |
| `--status-info` | #3D4A5C | Badge aktif/pemasukan |

- **Font**: Inter Variable (dibundel), cadangan `"Segoe UI", system-ui`.
- **Bahasa UI**: Indonesia; uang `Rp 1.250.000`, ringkas `4,7 jt`; tanggal `18 Des 2026`.
- **Bentuk**: kartu radius 20–28px, tombol dan badge berbentuk pil.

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
- Checkbox, tombol "Selesai", dan form "Tambah tugas" langsung menulis ke database lalu `fetchAll()`; toast "Tugas selesai." menyediakan "Urungkan".
- Batasan: tugas tanpa tenggat menambah hitungan Terbuka, tetapi tidak tampil di Tenggat berikutnya. Karena itu form mengisi tenggat hari ini secara default.

### F2: Proyek
- Form validasi manual: nama, start date, deadline wajib; budget ≥ 0.
- Edit mempertahankan `description` dan `startDate` dari data proyek.
- Status workflow bebas lewat select (Aktif/Selesai/Dihentikan).
- Progress = persentase tugas `done`; budget terpakai = total transaksi `pengeluaran` tertaut proyek.

### F3: Keuangan
- Form manual: Tanggal, Deskripsi, Jumlah, Tipe, Kategori (berubah sesuai tipe), Catatan, Project (opsional).
- Validasi: amount > 0, date/description/category wajib.
- List transaksi urut tanggal terbaru; edit/delete dengan konfirmasi.
- CSV import belum tersedia.

### F4: Tugas
- Form: title (wajib), project (opsional), status, priority, deadline, description.
- Tambah cepat dari Dashboard: judul + tenggat (default hari ini, boleh kosong) + prioritas, status `todo`, tanpa proyek (Pribadi).
- Toggle selesai dari halaman Tugas; menyelesaikan tugas juga bisa dari Tenggat berikutnya dan Perlu dikejar di Dashboard.

### F5: Analitik
- Total pemasukan/pengeluaran/sisa 6 bulan dari `cashflowData`.
- Pengeluaran per kategori bulan berjalan dari transaksi `pengeluaran`.
- Progres proyek dari `projectsSummary`.

### F6: Pengaturan
- Profil (nama tampilan, label paket) disimpan di key `localStorage` `flowspace-ui`; langsung memperbarui sapaan dan avatar Dashboard.
- Info lokal: versi app, storage SQLite, jumlah baris data aktual.
- **Cadangan data** (V07):
  - "Buat cadangan" menyimpan semua proyek, tugas, dan transaksi ke satu file JSON di lokasi pilihan pengguna, lalu mencatat tanggal cadangan terakhir. Profil tidak ikut.
  - "Pulihkan dari file" memeriksa file sampai ke tiap baris, menampilkan jumlah isi cadangan dan data sekarang, lalu mengganti semua data setelah dikonfirmasi.
  - Data yang ada selalu disalin dulu; bila salinan atau pemulihan gagal, data tidak berubah. Pemulihan bisa diurungkan selama halaman belum ditinggalkan.
  - File dengan huruf rusak, jumlah tidak bulat, jumlah transaksi di bawah 1, atau anggaran minus ditolak. Tahun salah ketik yang sudah tersimpan tetap bisa dicadangkan; kolom tanggal kini dibatasi empat angka tahun.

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
│   ├── db.ts                # getMetrics, getProjectsSummary, getCashflowData,
│   │                        # getTasks, getTransactions, create/update/delete*
│   ├── webDb.ts             # mode web: localStorage (+ test)
│   └── backup.ts            # saveBackup, openBackup, restoreBackup (+ test)
├── db/
│   ├── connection.ts        # Database.load('sqlite:flowspace.db') (cache)
│   ├── migrations/          # 001_init.sql, 002_add_indexes.sql, 003_seed.sql
│   └── queries/             # projects.ts, tasks.ts, transactions.ts
├── assets/latar.svg         # latar gradasi
├── features/
│   ├── dashboard/
│   │   ├── components/      # Sidebar, TopBar, SummaryCard, CashflowChart (+ test),
│   │   │                    # ProgressCard, UpcomingTasks, OverdueTasks, AddTaskCard,
│   │   │                    # ActiveProjects, RecentTransactions, Rings, SectionHeader
│   │   ├── store/           # dashboardStore.ts, uiStore.ts (+ tests)
│   │   ├── dashboardMetrics.ts (+ test)  # buildDashboardView
│   │   ├── DashboardPage.tsx
│   │   └── types.ts
│   ├── projects/ProjectsPage.tsx
│   ├── finance/FinancePage.tsx
│   ├── tasks/TasksPage.tsx
│   ├── analytics/AnalyticsPage.tsx
│   └── settings/            # SettingsPage.tsx, BackupCard.tsx, backupFormat.ts (+ tests)
└── shared/
    ├── components/          # Button, Card, Badge, DataFeedback, ToastHost, formStyles, uiStyles
    ├── utils/               # formatRupiah.ts, dateHelpers.ts (+ tests)
    └── constants/           # categories.ts, colors.ts
```

### State Management (Zustand)
- `dashboardStore`: `metrics`, `projectsSummary`, `cashflowData`, `tasks`, `transactions`, `loading`, `error`, `fetchAll()`, `reset()`. Tidak dipersist.
- `uiStore` (persist `flowspace-ui`): `isCollapsed`, `profileName`, `profilePlan`, `lastBackupAt`, `setLastBackupAt`, `toggleSidebar`, `setSidebarCollapsed`, `setProfile`, `toast`, `showToast`, `dismissToast`. Hanya preferensi UI yang dipersist (toast tidak).
- Notifikasi dihitung di `notifications.ts` (`buildNotifications`), pencarian di `globalSearch.ts` (`searchEverything`).
- Data diambil lewat `tauri-plugin-sql` langsung di `api/db.ts`. `invoke` custom hanya untuk cadangan data (`api/backup.ts`).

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
- [x] Vitest + RTL: 34 tes lolos (8 file); coverage statements 73,59% (angka saat rilis 1.1.0)

### Acceptance Criteria (v1.1)
- [x] Ikon FlowSpace terpasang di jendela/taskbar/installer; metadata Cargo bukan bawaan scaffold
- [x] Quick-add Dashboard langsung tampil di To-Do List
- [x] Loading state, error state, dan toast simpan/hapus ada di semua halaman
- [x] Search global TopBar mencocokkan proyek/transaksi/tugas dari SQLite; `/` fokus, Esc menutup
- [x] Kalender bisa pindah bulan dan menandai event di bulan yang tepat
- [x] Lonceng menampilkan deadline ≤ 7 hari (termasuk overdue) dan over budget; klik membuka halaman terkait

> Kriteria v1.0 dan v1.1 di atas dicatat sesuai desain lama (label English, sidebar 280px, kalender, budget meter).

### Acceptance Criteria (Desain clean, belum dirilis)
- [x] Dashboard mengikuti `design/flowspace-clean.png` dan muat tanpa scroll di 1280×800
- [x] Semua halaman memakai tema, komponen, dan bahasa yang sama
- [x] Semua angka dan daftar Dashboard berasal dari data, termasuk keadaan kosong dan 1 item
- [x] Menyelesaikan, mengurungkan, dan menambah tugas dari Dashboard tersimpan
- [x] Tidak ada scroll horizontal di lebar 900–2560px
- [x] 47 tes lolos (9 file); coverage statements 75,45%
- [x] Installer desktop dibuat ulang

### Acceptance Criteria (Cadangan data, belum dirilis)
- [x] Data setelah dipulihkan sama persis dengan saat dicadangkan, diuji di aplikasi desktop
- [x] File rusak, bukan cadangan FlowSpace, atau berisi baris tidak sah ditolak dengan penjelasan
- [x] Kegagalan di tengah pemulihan tidak mengubah data yang ada
- [x] 64 tes frontend (12 file) dan 5 tes Rust lolos; coverage statements 78,84%
- [ ] Installer desktop dibuat ulang dengan fitur ini

---

## Post-MVP Roadmap

| Phase | Features |
|-------|----------|
| **v1.1** ✅ | Ikon & metadata, quick-add fix, loading/error/toast, search global, kalender multi-bulan, notifikasi |
| **v1.2** | Cadangan dan pemulihan data ✅, CSV import transaksi, sort/filter/pagination, kategori custom |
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
