# FlowSpace Desktop — Tiket Implementasi v1.0 & v1.1

> Scope: **Semua halaman** — Dashboard, Proyek, Keuangan, Tugas, Analitik, Pengaturan.
> Tiket T01–T26 dan V01–V05 adalah riwayat: nama komponen, label English, dan acuan `UI.jpg` (sudah dihapus) di dalamnya menggambarkan kondisi saat tiket selesai. Kondisi UI sekarang ada di V06 dan `SPEC.md`.
> Satu tiket = satu hal yang bisa selesai dan dites dalam satu sesi.
> Catatan: tiket T13/T17–T24 sudah disesuaikan dengan UI dan fitur final (label English, 6 menu, SQLite tersambung penuh, halaman placeholder sudah diganti halaman fungsional).

---

## T01 — Scaffold Tauri 2 + React + TypeScript

**Tujuan:** Menyiapkan kerangka aplikasi Tauri 2 dengan React + TypeScript yang bisa dijalankan.

**Langkah kerja:**
1. Jalankan `npm create tauri-app@latest` di folder proyek, pilih template **React + TypeScript + Vite**.
2. Jangan menurunkan versi paket hasil scaffold (Tauri, React, Vite).
3. Jalankan `npm install`.
4. Jalankan `npm run tauri dev`.

**Acceptance criteria:**
- [x] Jendela Tauri terbuka menampilkan halaman kosong/default.
- [x] `npm run tauri dev` selesai tanpa error.
- [x] Versi paket scaffold tidak diubah/diturunkan.

**Bergantung pada:** tidak ada
**Ukuran:** S

---

## T02 — Pasang dependency MVP

**Tujuan:** Menambahkan seluruh dependency MVP dengan versi pasti.

**Langkah kerja:**
1. Pasang paket tambahan: `npm install --save-exact @tauri-apps/api @tauri-apps/plugin-sql react-router-dom@6 zustand@4 recharts@2 date-fns@3 lucide-react clsx tailwind-merge tailwindcss@3 postcss autoprefixer`.
2. Pasang devDependencies: `npm install -D --save-exact @biomejs/biome vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom jsdom`.
3. Jangan pasang `plugin-dialog`, `plugin-fs`, `plugin-opener`, `react-hook-form`, `zod`, `@hookform/resolvers` (post-MVP).
4. Pastikan paket yang ditambahkan di tiket ini tercatat dengan versi persis (tanpa `^`) di `package.json`; paket bawaan scaffold tidak diubah.

**Acceptance criteria:**
- [x] Semua paket MVP ada di `package.json`; paket yang ditambahkan di tiket ini berversi persis.
- [x] Tidak ada paket post-MVP terpasang.
- [x] `npm install` bersih tanpa error.

**Bergantung pada:** T01
**Ukuran:** S

---

## T03 — Konfigurasi tooling (Tailwind, Biome, TS strict, Vitest, alias)

**Tujuan:** Menyiapkan tooling build, lint, test, dan path alias.

**Langkah kerja:**
1. Inisialisasi Tailwind CSS + PostCSS; buat `tailwind.config.js` dan `src/index.css` berisi token warna gelap dari PRD (Bagian UI/UX).
2. Buat `biome.json`; tambah script `lint` dan `format` di `package.json`.
3. Set `strict: true` di `tsconfig.json`.
4. Konfigurasi Vitest (environment `jsdom`, setup file `@testing-library/jest-dom`); tambah script `test` = `vitest run` dan `coverage` = `vitest run --coverage`.
5. Tambah path alias `@/*` → `src/*` di `tsconfig.json` dan `vite.config.ts`.

**Acceptance criteria:**
- [x] `npm run lint` berjalan tanpa error konfigurasi.
- [x] `npm run test` berjalan (0 test, tidak error).
- [x] Import `@/...` dikenali TypeScript dan Vite.
- [x] Token warna PRD tersedia sebagai CSS variable/Tailwind theme.

**Bergantung pada:** T02
**Ukuran:** M

---

## T04 — Setup izin SQL Tauri

**Tujuan:** Memberi aplikasi akses SQLite lewat `tauri-plugin-sql`.

**Langkah kerja:**
1. Tambah `sql:default` dan `sql:allow-execute` di `src-tauri/capabilities/default.json`.
2. Tambah dependency `tauri-plugin-sql = { version = "2", features = ["sqlite"] }` di `src-tauri/Cargo.toml`.
3. Daftarkan plugin sql di `src-tauri/src/lib.rs` (`tauri_plugin_sql::Builder::default()`).

**Acceptance criteria:**
- [x] `default.json` memuat kedua izin `sql:default` dan `sql:allow-execute`.
- [x] `Cargo.toml` memuat `tauri-plugin-sql` dengan feature `sqlite`.
- [x] `npm run tauri dev` tetap berjalan setelah perubahan.

**Bergantung pada:** T03
**Ukuran:** S

---

## T05 — Koneksi database

**Tujuan:** Menyediakan koneksi SQLite tunggal untuk aplikasi.

**Langkah kerja:**
1. Buat `src/db/connection.ts` berisi `Database.load('sqlite:flowspace.db')` (cache instance).
2. Verifikasi koneksi dengan query ringan `SELECT 1` saat pengembangan (hapus setelah terverifikasi).

**Acceptance criteria:**
- [x] `src/db/connection.ts` mengekspor koneksi `sqlite:flowspace.db`.
- [x] Aplikasi berjalan tanpa error saat memuat database.
- [x] Tidak memakai `invoke`.

**Bergantung pada:** T04
**Ukuran:** S

---

## T06 — Migrasi & seed database

**Tujuan:** Membuat skema, indeks, dan data seed lewat tiga file migrasi.

**Langkah kerja:**
1. Buat `src/db/migrations/001_init.sql` — tabel `projects`, `tasks`, `transactions` (tanpa tabel `__migrations`).
2. Buat `src/db/migrations/002_add_indexes.sql` — semua indeks dari SPEC Bagian 2.2.
3. Buat `src/db/migrations/003_seed.sql`:
   - 4 proyek (aktif, aktif, selesai, dihentikan), tanggal relatif `date('now', ...)`.
   - 15 tugas; `t9` berstatus `done`.
   - 36 transaksi 6 bulan (5 bulan lalu s/d bulan berjalan), kolom eksplisit `(id, date, description, amount, type, category, notes, project_id)`.
   - Offset maksimum `+27 days`; transaksi bulan berjalan hanya `+1`/`+2 days`.
   - Kategori pengeluaran `Investasi` → `Lainnya`; deskripsi `tx6` = `Beli saham`, `tx36` = `Beli reksadana`.
4. Daftarkan ketiga migrasi lewat `add_migrations` di `src-tauri/src/lib.rs`.

**Acceptance criteria:**
- [x] Tiga file migrasi ada dan terdaftar di `lib.rs`.
- [x] Seed memakai tanggal relatif dan tidak ada transaksi bulan berjalan di masa depan.
- [x] Tidak ada tabel `__migrations` buatan sendiri.
- [x] `npm run tauri dev` menjalankan migrasi tanpa error.

**Bergantung pada:** T05
**Ukuran:** M

---

## T07 — Tipe bersama & tipe Dashboard

**Tujuan:** Menyediakan tipe yang dipakai query, store, dan komponen.

**Langkah kerja:**
1. Buat `src/shared/types/common.ts` — `Id`, `Timestamp`, `UUID`.
2. Buat `src/shared/types/enums.ts` — `ProjectStatus`, `TaskStatus`, `TransactionType`.
3. Buat `src/features/dashboard/types.ts` — `ProjectWithStats` (termasuk `description`, `startDate`), `CashflowPoint`, `DashboardMetrics`, `TaskWithProject`, `TransactionWithProject`, serta tipe input CRUD (`ProjectInput`, `TaskInput`, `TransactionInput`).

**Acceptance criteria:**
- [x] Ketiga file tipe ada dan diekspor.
- [x] `ProjectWithStats`, `CashflowPoint`, `DashboardMetrics` sesuai SPEC 3.6 (plus field/tambahan untuk CRUD).
- [x] `tsc --noEmit` lolos untuk file tipe.

**Bergantung pada:** T03
**Ukuran:** S

---

## T08 — Query builder database

**Tujuan:** Menyediakan konstanta SQL untuk seluruh query Dashboard.

**Langkah kerja:**
1. Buat `src/db/queries/projects.ts` — `getAll`, `getMetrics` (satu query gabungan), `getProjectsSummary` (termasuk `description`, `start_date`), `insert`, `update`, `deleteTasks`, `deleteTransactions`, `delete`.
2. Buat `src/db/queries/tasks.ts` — `getAll`, `getOpenCount`, `insert`, `update`, `delete`.
3. Buat `src/db/queries/transactions.ts` — `getCashflowData`, `getAll`, `insert`, `update`, `delete`.
4. Salin SQL dari SPEC Bagian 4: 4.1 digabung menjadi satu query `getMetrics()` yang mengembalikan `activeProjects`, `openTasks`, `expenseThisMonth`, `incomeThisMonth`; 4.2 subquery (tanpa fan-out), 4.3 recursive CTE, `ORDER BY CASE p.status WHEN 'aktif' THEN 0 ELSE 1 END, p.deadline ASC`.

**Acceptance criteria:**
- [x] Semua query SPEC Bagian 4 tersedia sebagai konstanta.
- [x] `getMetrics()` adalah satu query gabungan yang mengembalikan `activeProjects`, `openTasks`, `expenseThisMonth`, `incomeThisMonth`.
- [x] Query 4.2 memakai subquery dan tidak menghasilkan fan-out.
- [x] Query 4.3 memakai recursive CTE tepat 6 bulan.
- [x] Tidak ada SQL inline di komponen.

**Bergantung pada:** T06
**Ukuran:** M

---

## T09 — Lapisan `api/db.ts`

**Tujuan:** Membungkus query menjadi fungsi async bertipe.

**Langkah kerja:**
1. Buat `src/api/db.ts` dengan `getMetrics()`, `getProjectsSummary()`, `getCashflowData()`, `getTasks()`, `getTransactions()`, serta CRUD `create/update/delete` untuk project, task, dan transaction.
2. Implementasi memakai `Database.load` + `db.select<...>()` dari `src/db/connection.ts`.
3. Pakai `projectQueries` / `transactionQueries`; jangan tulis ulang SQL.
4. Beri tipe hasil dari `src/features/dashboard/types.ts`.
5. Petakan hasil `db.select` dari snake_case ke camelCase sesuai tipe SPEC 3.6 (`total_budget` → `totalBudget`, `budget_used` → `budgetUsed`, `task_total` → `taskTotal`, `task_done` → `taskDone`, dst.).
6. Untuk `getCashflowData()`, isi `CashflowPoint.label` dengan `getMonthLabel(month)` dari `src/shared/utils/dateHelpers.ts`.

**Acceptance criteria:**
- [x] Fungsi baca dan CRUD mengembalikan/menulis data ke SQLite.
- [x] Field camelCase (`totalBudget`, `budgetUsed`, `taskTotal`, `taskDone`, `description`, `startDate`, `projectName`, dll.) terisi.
- [x] `label` pada `CashflowPoint` terisi dari `getMonthLabel`.
- [x] Tidak ada SQL baru di file ini.
- [x] Tidak memakai `invoke`.

**Bergantung pada:** T07, T08, T11
**Ukuran:** S

---

## T10 — `formatRupiah` + tes

**Tujuan:** Memformat angka Rupiah untuk ditampilkan.

**Langkah kerja:**
1. Buat `src/shared/utils/formatRupiah.ts` — input `number` (Rupiah), output `"Rp 1.250.000"`.
2. Buat `src/shared/utils/formatRupiah.test.ts` sesuai SPEC Bagian 7.2.

**Acceptance criteria:**
- [x] `formatRupiah(1250000)` → `"Rp 1.250.000"`.
- [x] `formatRupiah(0)` → `"Rp 0"`.
- [x] Nilai negatif terformat benar.
- [x] Tes `formatRupiah` lolos.

**Bergantung pada:** T03
**Ukuran:** S

---

## T11 — `dateHelpers` (`formatDate`, `getMonthLabel`) + tes

**Tujuan:** Menyediakan format tanggal dan label bulan berbahasa Indonesia.

**Langkah kerja:**
1. Buat `src/shared/utils/dateHelpers.ts` — `formatDate` dan `getMonthLabel` (date-fns locale `id`, format `MMM yy`, mis. `"Nov 26"`, `"Des 26"`).
2. Buat `src/shared/utils/dateHelpers.test.ts` untuk `formatDate` dan `getMonthLabel` saja.

**Acceptance criteria:**
- [x] `getMonthLabel('2026-11')` → `"Nov 26"`; `getMonthLabel('2026-12')` → `"Des 26"`.
- [x] `formatDate` menghasilkan tanggal yang terbaca.
- [x] Tes `dateHelpers` lolos.

**Bergantung pada:** T03
**Ukuran:** S

---

## T12 — Konstanta kategori & warna

**Tujuan:** Menyediakan data referensi kategori dan warna proyek.

**Langkah kerja:**
1. Buat `src/shared/constants/categories.ts` — kategori pemasukan (Gaji, Freelance, Investasi, Lainnya) dan pengeluaran (Makanan, Transport, Hiburan, Belanja, Tagihan, Kesehatan, Pendidikan, Lainnya).
2. Buat `src/shared/constants/colors.ts` — palette warna proyek dari PRD.

**Acceptance criteria:**
- [x] Daftar kategori sesuai PRD.
- [x] Palette warna proyek tersedia dan diekspor.
- [x] `tsc --noEmit` lolos.

**Bergantung pada:** T03
**Ukuran:** S

---

## T13 — Base UI kit

**Tujuan:** Menyediakan komponen dasar yang dipakai Dashboard.

**Langkah kerja:**
1. Buat `src/shared/components/Button.tsx` — state default/hover/focus-visible/active/disabled.
2. Buat `src/shared/components/Card.tsx` — surface gelap dengan border.
3. Buat `src/shared/components/Badge.tsx` — varian status (aktif/selesai/dihentikan, pemasukan/pengeluaran).
4. (Dihapus) `PlaceholderPage.tsx` sudah tidak dipakai — semua route kini punya halaman fungsional.

**Acceptance criteria:**
- [x] Komponen dasar (`Button`, `Card`, `Badge`, `formStyles`) ada dan memakai token warna `UI.jpg`.
- [x] Button punya semua state interaktif.
- [x] Badge mendukung status proyek dan tipe transaksi.
- [x] `tsc --noEmit` lolos.

**Bergantung pada:** T03, T12
**Ukuran:** M

---

## T14 — `useUIStore` (sidebar collapse + persist)

**Tujuan:** Menyimpan state sidebar secara persisten.

**Langkah kerja:**
1. Buat `src/features/dashboard/store/uiStore.ts` dengan Zustand + middleware `persist`.
2. State: `isCollapsed` (default `false`), aksi `toggleSidebar`.
3. Hanya preferensi UI yang dipersist, bukan data.

**Acceptance criteria:**
- [x] `isCollapsed` bertahan setelah aplikasi ditutup dan dibuka lagi.
- [x] `toggleSidebar` mengubah state.
- [x] Data dashboard tidak ikut dipersist.

**Bergantung pada:** T03
**Ukuran:** S

---

## T15 — `dashboardStore` + `fetchAll` + tes

**Tujuan:** Menyimpan hasil query agregat untuk Dashboard.

**Langkah kerja:**
1. Buat `src/features/dashboard/store/dashboardStore.ts` dengan state `metrics`, `projectsSummary`, `cashflowData`, `tasks`, `transactions`, `loading`, `error`.
2. Implementasi `fetchAll()` memanggil 5 query (`getMetrics`, `getProjectsSummary`, `getCashflowData`, `getTasks`, `getTransactions`) dari `src/api/db.ts` dan menyimpan hasilnya langsung (view model dihitung di `dashboardMetrics.ts`).
3. Implementasi `reset()` mengosongkan state.
4. Buat `src/features/dashboard/store/dashboardStore.test.ts` sesuai SPEC Bagian 7.1.

**Acceptance criteria:**
- [x] `fetchAll()` memanggil 5 query dan mengisi state.
- [x] `reset()` mengosongkan state.
- [x] Tes store lolos.
- [x] Tidak ada perhitungan ulang dari baris mentah.

**Bergantung pada:** T07, T09, T11
**Ukuran:** M

---

## T16 — Hook `useDashboardMetrics` & `useProjectsSummary`

**Tujuan:** Menyediakan selector store untuk komponen.

**Langkah kerja:**
1. Buat `src/features/dashboard/hooks/useDashboardMetrics.ts` — subscribe `metrics` + `cashflowData`.
2. Buat `src/features/dashboard/hooks/useProjectsSummary.ts` — subscribe `projectsSummary`.

**Acceptance criteria:**
- [x] Kedua hook mengembalikan data dari `dashboardStore`.
- [x] Tidak ada logika bisnis baru di hook.
- [x] `tsc --noEmit` lolos.

**Bergantung pada:** T15
**Ukuran:** S

---

## T22a — Wiring minimal (routes, providers, halaman Dashboard kosong)

**Tujuan:** Menyediakan kerangka aplikasi agar komponen Dashboard bisa dipasang.

**Langkah kerja:**
1. Buat `src/app/routes.tsx` — route `/`, `/projects`, `/finance`, `/todos`, `/analytics`, `/settings` (semua kini halaman fungsional lazy-loaded).
2. Buat `src/app/providers.tsx` — inisialisasi store (UI + dashboard).
3. Buat halaman Dashboard kosong `src/features/dashboard/DashboardPage.tsx` sebagai target route `/`.
4. Update `src/app/App.tsx` dan `src/app/main.tsx` minimal: React Router + provider dari `providers.tsx` merender routes.

**Acceptance criteria:**
- [x] Aplikasi memakai React Router v6.
- [x] Route `/` dan lima route lain terdaftar.
- [x] Halaman Dashboard kosong tampil tanpa error saat aplikasi dijalankan.
- [x] Tidak ada error saat navigasi.

**Bergantung pada:** T14, T16
**Ukuran:** S

---

## T17 — Komponen `Sidebar`

**Tujuan:** Menampilkan navigasi utama dengan state collapse.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/Sidebar.tsx` dengan props `isCollapsed`, `onToggle`, `activeRoute`.
2. Lebar terbuka **280px**, menciut **72px** (ikon saja).
3. Item (label English, 6 menu): Dashboard (`/`), Projects (`/projects`), Finances (`/finance`), Tasks & To-Do (`/todos`), Analytics (`/analytics`), Settings (`/settings`).
4. Active state highlight; state collapse dari `useUIStore`.
5. Tambahkan `Sidebar` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [x] Lebar berubah 280px ↔ 72px saat toggle.
- [x] 6 item navigasi tampil dan bisa diklik.
- [x] Item aktif ter-highlight.
- [x] State collapse bertahan setelah restart.
- [x] `Sidebar` tampil di halaman Dashboard.

**Bergantung pada:** T13, T14, T22a
**Ukuran:** M

---

## T18 — Komponen `MetricCard` & `SummaryMetrics`

**Tujuan:** Menampilkan ringkasan metrik Dashboard.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/MetricCard.tsx` dengan props `title`, `children` (kartu pembungkus presentational murni).
2. Buat `SummaryMetrics.tsx` berisi 3 kartu sesuai `UI.jpg`: Active Projects (count + ProgressRing), Today's Tasks (done/total + ProgressRing), Financial Health (net + sparkline + income/expenses).
3. Tambahkan `SummaryMetrics` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [x] Props sesuai SPEC 3.2 (disesuaikan desain `UI.jpg`).
- [x] Nilai uang memakai `formatRupiah()`.
- [x] Tampil rapi di grid 3 kolom.
- [x] `SummaryMetrics` tampil di halaman Dashboard.

**Bergantung pada:** T10, T13, T22a
**Ukuran:** S

---

## T19 — Komponen `ProjectCard`

**Tujuan:** Menampilkan ringkasan satu proyek aktif di Dashboard.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/ProjectCard.tsx` dengan props `project: DashboardProject`.
2. Tampilkan nama, progress %, milestone (tugas berikutnya), due (`MMM d`).
3. Informasi lengkap proyek (badge status, budget terpakai vs total, deadline) tampil di halaman Projects.

**Acceptance criteria:**
- [x] Field sesuai desain `UI.jpg` tampil (nama, progress, milestone, due).
- [x] Progress memakai data dari `ProjectWithStats`.
- [x] `ProjectCard` tampil di halaman Dashboard.
- [x] Data status & budget tersedia di halaman Projects.

**Bergantung pada:** T07, T10, T11, T13, T22a
**Ukuran:** S

---

## T20 — Komponen `ProjectCardList`

**Tujuan:** Menampilkan daftar proyek dari store.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/ProjectCardList.tsx`.
2. Ambil data dari `dashboardStore` lewat `buildDashboardView` dan render maksimal 3 proyek aktif.
3. Tangani state kosong.
4. Tambahkan `ProjectCardList` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [x] Maksimal 3 proyek aktif tampil (sesuai `UI.jpg`); daftar lengkap ada di halaman Projects.
- [x] Urutan sesuai query (aktif dulu, lalu deadline).
- [x] State kosong/loading ditangani.
- [x] `ProjectCardList` tampil di halaman Dashboard.

**Bergantung pada:** T16, T19, T22a
**Ukuran:** S

---

## T21 — Komponen `CashflowChart`

**Tujuan:** Menampilkan grafik arus kas 6 bulan + ringkasan Finance Budget.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/CashflowChart.tsx` dengan props `cashflow: ChartPoint[]`, `financeBudget: FinanceBudget`.
2. Recharts `AreaChart` dua seri: income (`#ff5a2a`) dan expenses (`#b83a1d`), sesuai `UI.jpg`.
3. Sumbu X label bulan English 3 huruf (`Jul`–`Dec`); tooltip menampilkan income & expenses (format Rupiah).
4. Panel kanan: Finance budget (net bulan ini, progress bar) + 3 transaksi terbaru.
5. Dipakai di halaman Dashboard dan Analytics.

**Acceptance criteria:**
- [x] Grafik tampil dengan 6 titik bulan.
- [x] Label bulan English (mis. "Nov", "Dec") sesuai `UI.jpg`.
- [x] Tooltip menampilkan income dan expenses.
- [x] Panel Finance budget + Recent Transactions tampil.
- [x] `CashflowChart` tampil di halaman Dashboard & Analytics.

**Bergantung pada:** T10, T11, T13, T16, T22a
**Ukuran:** M

---

## T22b — Finalisasi wiring & layout aplikasi

**Tujuan:** Menyambungkan shell aplikasi penuh dengan router, provider, dan layout dasar.

**Langkah kerja:**
1. Pastikan `src/app/App.tsx` dan `src/app/main.tsx` memakai React Router + provider dari `providers.tsx` tanpa boilerplate scaffold.
2. Pasang layout dasar: `Sidebar` tetap dan area konten `flex-1` untuk halaman Dashboard.
3. Pastikan seluruh route terhubung dan bisa dinavigasi.

**Acceptance criteria:**
- [x] Aplikasi memakai React Router v6 dan provider dari `providers.tsx`.
- [x] Layout dasar (Sidebar + konten `flex-1`) tampil.
- [x] Tidak ada error saat navigasi.

**Bergantung pada:** T17, T18, T19, T20, T21
**Ukuran:** S

---

## T23 — Komposisi halaman Dashboard

**Tujuan:** Merangkai seluruh komponen Dashboard di route `/`.

**Langkah kerja:**
1. Susun Dashboard sesuai `UI.jpg`: `TopBar`, 3 kartu `SummaryMetrics` (Active Projects, Today's Tasks, Financial Health), `ProjectCardList` + `CashflowChart`, lalu `TodoList` + `UpcomingDeadlines` + `BudgetMeter`.
2. Panggil `fetchAll()` saat mount (di `providers.tsx`).
3. Data dihitung dari SQLite lewat `buildDashboardView()` di `dashboardMetrics.ts`.

**Acceptance criteria:**
- [x] Route `/` menampilkan sidebar + 3 ringkasan + proyek + grafik + to-do + kalender + budget meter.
- [x] Data termuat dari SQLite saat mount.
- [x] Layout sesuai `UI.jpg` (sidebar 280px/72px, grid responsif).

**Bergantung pada:** T22b
**Ukuran:** M

---

## T24 — Halaman fungsional (menggantikan placeholder)

**Tujuan:** Mengisi semua menu dengan halaman fungsional berdata SQLite.

**Langkah kerja:**
1. Ganti placeholder dengan `ProjectsPage`, `FinancePage`, `TasksPage`, `SettingsPage`, dan tambah `AnalyticsPage`.
2. Semua halaman memakai `dashboardStore` + CRUD di `api/db.ts`.
3. Hapus `PlaceholderPage.tsx`.

**Acceptance criteria:**
- [x] `/projects`, `/finance`, `/todos`, `/analytics`, `/settings` menampilkan halaman fungsional.
- [x] Navigasi dari Sidebar dan tombol Create Now berfungsi.
- [x] CRUD proyek, transaksi, dan tugas tersimpan ke SQLite.
- [x] Profil Settings tersimpan (persist) dan Analytics menampilkan grafik.

**Bergantung pada:** T13, T17, T22b
**Ukuran:** S

---

## T25 — Verifikasi migrasi & seed data

**Tujuan:** Memastikan data seed termuat benar di aplikasi.

**Langkah kerja:**
1. Jalankan aplikasi dari database kosong (hapus file `flowspace.db` bila ada). Catatan: `flowspace.db` berada di folder data aplikasi (`%APPDATA%\<identifier-aplikasi>`), bukan di folder proyek.
2. Periksa jumlah data: 4 proyek, 15 tugas, 36 transaksi.
3. Periksa `CashflowChart` menampilkan 6 bulan dari SQLite (Jul–Des) dan metrik bulan berjalan terisi.
4. Pastikan tidak ada transaksi bulan berjalan bertanggal masa depan.

**Acceptance criteria:**
- [x] 4 proyek, 15 tugas, 36 transaksi termuat.
- [x] Grafik menampilkan tepat 6 bulan.
- [x] Tidak ada tanggal masa depan di bulan berjalan.
- [x] Migrasi hanya berjalan sekali (restart tidak menggandakan data).

**Bergantung pada:** T06, T09, T23
**Ukuran:** S

---

## T26 — Verifikasi akhir & build MSI

**Tujuan:** Memastikan kualitas lolos dan menghasilkan installer.

**Langkah kerja:**
1. Jalankan `npm run lint`.
2. Jalankan `npx tsc --noEmit`.
3. Jalankan `npm test` (20 tes, 5 file; coverage statements 64,87%; store + utils > 50%).
4. Jalankan `npm run tauri build`.
5. Pastikan file MSI & NSIS `FlowSpace_0.1.0` dihasilkan.

**Acceptance criteria:**
- [x] Lint bersih.
- [x] Typecheck lolos (tanpa `any`).
- [x] Semua tes lolos; coverage store + utils > 50%.
- [x] `npm run tauri build` menghasilkan installer MSI (`FlowSpace_0.1.0_x64_en-US.msi`) dan NSIS (`FlowSpace_0.1.0_x64-setup.exe`).

**Bergantung pada:** T23, T24, T25
**Ukuran:** M

---

# Fase v1.1 — Perbaikan & Post-MVP

> Ditambahkan setelah rilis 0.1.0; selesai di rilis 1.1.0 (2026-12-20). Format tiap tiket sama dengan T01–T26.

## V01 — Ikon & identitas aplikasi

**Tujuan:** Aplikasi terlihat sebagai produk FlowSpace, bukan template Tauri.

**Langkah kerja:**
1. Buat ikon FlowSpace (sumber `assets/icon.svg` → `assets/icon.png`) dan generate ulang `src-tauri/icons/` dengan `npx tauri icon`.
2. Perbarui `src-tauri/Cargo.toml`: `name = "flowspace"`, `description`, `authors`.

**Acceptance criteria:**
- [x] Ikon baru tampil di jendela, taskbar, dan installer.
- [x] Metadata `Cargo.toml` tidak lagi berisi nilai bawaan scaffold.
- [x] `npm run tauri build` berhasil menghasilkan MSI & NSIS.

**Bergantung pada:** tidak ada
**Ukuran:** S

---

## V02 — Perbaikan UX Dashboard & state

**Tujuan:** Tugas quick-add langsung terlihat; semua halaman punya loading, error, dan feedback.

**Langkah kerja:**
1. Pastikan tugas hasil quick-add Dashboard terlihat di To-Do List (urutkan tugas terbaru di atas).
2. Tampilkan loading state dan error state di Projects, Finances, Tasks, Analytics, Settings.
3. Tambah toast sukses/gagal untuk simpan dan hapus.

**Acceptance criteria:**
- [x] Quick-add dari Dashboard langsung terlihat tanpa pindah halaman.
- [x] Semua halaman menampilkan loading saat data diambil dan pesan error saat gagal.
- [x] Simpan/hapus menampilkan notifikasi singkat.

**Bergantung pada:** tidak ada
**Ukuran:** M

---

## V03 — Search global TopBar

**Tujuan:** Kotak search benar-benar berfungsi.

**Langkah kerja:**
1. Search mencocokkan nama/deskripsi proyek, deskripsi/kategori transaksi, dan judul/deskripsi tugas dari store.
2. Tampilkan hasil dropdown dengan link ke halaman terkait.
3. Shortcut `/` memfokuskan kotak search; Esc menutup hasil.

**Acceptance criteria:**
- [x] Mengetik kata kunci menampilkan hasil proyek/transaksi/tugas yang relevan.
- [x] Klik hasil membuka halaman terkait.
- [x] Shortcut `/` dan Esc berfungsi.
- [x] Data yang dicari memakai data SQLite, bukan placeholder.

**Bergantung pada:** tidak ada
**Ukuran:** M

---

## V04 — Kalender multi-bulan & notifikasi

**Tujuan:** Deadline lintas bulan terlihat dan lonceng menampilkan peringatan nyata.

**Langkah kerja:**
1. `UpcomingDeadlines`: tombol bulan sebelumnya/berikutnya, tandai hari event dari tugas & proyek.
2. Lonceng di TopBar: dropdown berisi deadline dekat (≤ 7 hari) dan status over budget.
3. Klik item notifikasi membuka halaman terkait.

**Acceptance criteria:**
- [x] Kalender bisa pindah bulan dan event muncul di bulan yang tepat.
- [x] Lonceng menampilkan daftar deadline dekat dan/atau over budget.
- [x] Klik notifikasi membuka halaman terkait.
- [x] Tidak ada error saat data kosong.

**Bergantung pada:** V02
**Ukuran:** M

---

## V05 - Mode web di browser

**Tujuan:** FlowSpace bisa dijalankan di browser biasa tanpa error Tauri `invoke`.

**Langkah kerja:**
1. Tambah adapter `src/api/webDb.ts` (localStorage key `flowspace-web-db-v1`) dengan API sama seperti `api/db.ts` + seed contoh.
2. `api/db.ts` memilih adapter web saat `__TAURI_INTERNALS__` tidak ada; Tauri tetap SQLite.
3. Tambah script `dev:web` dan tes adapter web.

**Acceptance criteria:**
- [x] Mode web bisa dibuka di browser tanpa "Failed to load data".
- [x] CRUD proyek/tugas/transaksi berjalan dan bertahan setelah reload.
- [x] Mode desktop Tauri tetap memakai SQLite.
- [x] Tes otomatis adapter web lolos (38 tes, 9 file).

**Bergantung pada:** tidak ada
**Ukuran:** M

---

## V06 — Desain clean di semua halaman

**Tujuan:** Menerapkan `design/flowspace-clean.png` ke aplikasi.

**Langkah kerja:**
1. Ganti token warna di `src/index.css` dan `tailwind.config.js`, tambah latar `src/assets/latar.svg`, bundel font Inter.
2. Bangun ulang Sidebar, TopBar, dan kartu Dashboard; ubah `buildDashboardView()` sesuai isi kartu baru.
3. Hapus komponen yang tidak dipakai lagi (kalender, to-do berfilter, budget meter, kartu metrik lama).
4. Selaraskan Proyek, Keuangan, Tugas, Analitik, Pengaturan, dan terjemahkan label ke bahasa Indonesia.
5. Sesuaikan tes dan dokumen.

**Acceptance criteria:**
- [x] Dashboard cocok dengan gambar desain di 1280×800 tanpa scroll.
- [x] Selesai, urungkan, dan tambah tugas dari Dashboard tersimpan setelah reload (diuji di mode web).
- [x] Pencarian, notifikasi, Buat baru, dan ciutkan sidebar tetap berfungsi.
- [x] Lint, typecheck, 47 tes (9 file), dan `vite build` lolos.
- [x] Tampil benar di jendela Tauri 1280×800 dengan data SQLite.
- [x] Installer dibuat ulang.

**Bergantung pada:** V02, V03, V04, V05
**Ukuran:** L

---

## V07 — Cadangan dan pemulihan data

**Tujuan:** Data tidak hilang bila laptop rusak atau file database terhapus.

**Langkah kerja:**
1. Tentukan format file JSON berversi dan pemeriksaannya di `src/features/settings/backupFormat.ts`.
2. Tambah `src/api/backup.ts` (desktop dan mode web) serta query `exportAll` di tiap query builder.
3. Tambah perintah Rust di `src-tauri/src/backup.rs`: dialog simpan/buka dan penggantian isi database dalam satu transaksi.
4. Tambah kartu "Cadangan data" di Pengaturan.

**Acceptance criteria:**
- [x] Data setelah dipulihkan sama persis dengan saat dicadangkan (diuji di aplikasi desktop dengan database terpisah).
- [x] Data yang ada disalin sebelum diganti; bila salinan gagal ditulis, database tidak disentuh.
- [x] Bila satu baris ditolak SQLite, data lama tetap utuh.
- [x] File rusak ditolak dengan penjelasan, dan pemulihan bisa diurungkan.
- [x] Konfirmasi hapus di Proyek, Keuangan, dan Tugas tidak berubah.
- [x] Lint, typecheck, 64 tes frontend (12 file), dan 5 tes Rust lolos.
- [ ] Installer dibuat ulang.

**Bergantung pada:** V06
**Ukuran:** M

---

## Ringkasan Tiket

| ID | Judul | Ukuran | Bergantung pada |
|----|-------|--------|-----------------|
| T01 | Scaffold Tauri 2 + React + TypeScript | S | tidak ada |
| T02 | Pasang dependency MVP | S | T01 |
| T03 | Konfigurasi tooling | M | T02 |
| T04 | Setup izin SQL Tauri | S | T03 |
| T05 | Koneksi database | S | T04 |
| T06 | Migrasi & seed database | M | T05 |
| T07 | Tipe bersama & tipe Dashboard | S | T03 |
| T08 | Query builder database | M | T06 |
| T09 | Lapisan `api/db.ts` | S | T07, T08, T11 |
| T10 | `formatRupiah` + tes | S | T03 |
| T11 | `dateHelpers` + tes | S | T03 |
| T12 | Konstanta kategori & warna | S | T03 |
| T13 | Base UI kit | M | T03, T12 |
| T14 | `useUIStore` (sidebar + persist) | S | T03 |
| T15 | `dashboardStore` + tes | M | T07, T09, T11 |
| T16 | Hook `useDashboardMetrics` & `useProjectsSummary` | S | T15 |
| T22a | Wiring minimal (routes, providers, Dashboard kosong) | S | T14, T16 |
| T17 | Komponen `Sidebar` | M | T13, T14, T22a |
| T18 | Komponen `MetricCard` | S | T10, T13, T22a |
| T19 | Komponen `ProjectCard` | S | T07, T10, T11, T13, T22a |
| T20 | Komponen `ProjectCardList` | S | T16, T19, T22a |
| T21 | Komponen `CashflowChart` | M | T10, T11, T13, T16, T22a |
| T22b | Finalisasi wiring & layout aplikasi | S | T17–T21 |
| T23 | Komposisi halaman Dashboard | M | T22b |
| T24 | Halaman fungsional (menggantikan placeholder) | S | T13, T17, T22b |
| T25 | Verifikasi migrasi & seed data | S | T06, T09, T23 |
| T26 | Verifikasi akhir & build MSI | M | T23, T24, T25 |
| V01 | Ikon & identitas aplikasi | S | tidak ada |
| V02 | Perbaikan UX Dashboard & state | M | tidak ada |
| V03 | Search global TopBar | M | tidak ada |
| V04 | Kalender multi-bulan & notifikasi | M | V02 |
| V05 | Mode web di browser (localStorage + seed) | M | tidak ada |
| V06 | Desain clean di semua halaman | L | V02, V03, V04, V05 |
| V07 | Cadangan dan pemulihan data | M | V06 |
