# FlowSpace Desktop — Tiket Implementasi MVP v1.0

> Scope: **Dashboard saja** (SPEC.md Bagian 8). Satu tiket = satu hal yang bisa selesai dan dites dalam satu sesi.
> Urutan mengikuti ketergantungan; tidak ada fitur di luar SPEC.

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
3. Buat `src/features/dashboard/types.ts` — `ProjectWithStats`, `CashflowPoint`, `DashboardMetrics` (persis SPEC Bagian 3.6).

**Acceptance criteria:**
- [x] Ketiga file tipe ada dan diekspor.
- [x] `ProjectWithStats`, `CashflowPoint`, `DashboardMetrics` sesuai SPEC 3.6.
- [x] `tsc --noEmit` lolos untuk file tipe.

**Bergantung pada:** T03
**Ukuran:** S

---

## T08 — Query builder database

**Tujuan:** Menyediakan konstanta SQL untuk seluruh query Dashboard.

**Langkah kerja:**
1. Buat `src/db/queries/projects.ts` — `projectQueries.getAll`, `projectQueries.getMetrics` (satu query gabungan), `projectQueries.getProjectsSummary`.
2. Buat `src/db/queries/tasks.ts` — `taskQueries`.
3. Buat `src/db/queries/transactions.ts` — `transactionQueries.getCashflowData`.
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
1. Buat `src/api/db.ts` dengan `getMetrics()`, `getProjectsSummary()`, `getCashflowData()`.
2. Implementasi memakai `Database.load` + `db.select<...>()` dari `src/db/connection.ts`.
3. Pakai `projectQueries` / `transactionQueries`; jangan tulis ulang SQL.
4. Beri tipe hasil dari `src/features/dashboard/types.ts`.
5. Petakan hasil `db.select` dari snake_case ke camelCase sesuai tipe SPEC 3.6 (`total_budget` → `totalBudget`, `budget_used` → `budgetUsed`, `task_total` → `taskTotal`, `task_done` → `taskDone`, dst.).
6. Untuk `getCashflowData()`, isi `CashflowPoint.label` dengan `getMonthLabel(month)` dari `src/shared/utils/dateHelpers.ts`.

**Acceptance criteria:**
- [x] Tiga fungsi mengembalikan data dari SQLite.
- [x] Field camelCase (`totalBudget`, `budgetUsed`, `taskTotal`, `taskDone`) terisi.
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
4. Buat `src/shared/components/PlaceholderPage.tsx` — teks "Segera hadir".

**Acceptance criteria:**
- [x] Keempat komponen ada dan memakai token warna PRD.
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
- [ ] `isCollapsed` bertahan setelah aplikasi ditutup dan dibuka lagi.
- [ ] `toggleSidebar` mengubah state.
- [ ] Data dashboard tidak ikut dipersist.

**Bergantung pada:** T03
**Ukuran:** S

---

## T15 — `dashboardStore` + `fetchAll` + tes

**Tujuan:** Menyimpan hasil query agregat untuk Dashboard.

**Langkah kerja:**
1. Buat `src/features/dashboard/store/dashboardStore.ts` dengan state `metrics`, `projectsSummary`, `cashflowData`, `loading`, `error`.
2. Implementasi `fetchAll()` memanggil 3 query agregat (`getMetrics`, `getProjectsSummary`, `getCashflowData`) dari `src/api/db.ts` dan menyimpan hasilnya langsung (tanpa hitung ulang dari data mentah).
3. Implementasi `reset()` mengosongkan state.
4. Buat `src/features/dashboard/store/dashboardStore.test.ts` sesuai SPEC Bagian 7.1.

**Acceptance criteria:**
- [ ] `fetchAll()` memanggil 3 query agregat dan mengisi state.
- [ ] `reset()` mengosongkan state.
- [ ] Tes store lolos.
- [ ] Tidak ada perhitungan ulang dari baris mentah.

**Bergantung pada:** T07, T09, T11
**Ukuran:** M

---

## T16 — Hook `useDashboardMetrics` & `useProjectsSummary`

**Tujuan:** Menyediakan selector store untuk komponen.

**Langkah kerja:**
1. Buat `src/features/dashboard/hooks/useDashboardMetrics.ts` — subscribe `metrics` + `cashflowData`.
2. Buat `src/features/dashboard/hooks/useProjectsSummary.ts` — subscribe `projectsSummary`.

**Acceptance criteria:**
- [ ] Kedua hook mengembalikan data dari `dashboardStore`.
- [ ] Tidak ada logika bisnis baru di hook.
- [ ] `tsc --noEmit` lolos.

**Bergantung pada:** T15
**Ukuran:** S

---

## T22a — Wiring minimal (routes, providers, halaman Dashboard kosong)

**Tujuan:** Menyediakan kerangka aplikasi agar komponen Dashboard bisa dipasang.

**Langkah kerja:**
1. Buat `src/app/routes.tsx` — route `/` ke halaman Dashboard kosong dan route placeholder `/projects`, `/finance`, `/todos`, `/settings`.
2. Buat `src/app/providers.tsx` — inisialisasi store (UI + dashboard).
3. Buat halaman Dashboard kosong `src/features/dashboard/DashboardPage.tsx` sebagai target route `/`.
4. Update `src/app/App.tsx` dan `src/app/main.tsx` minimal: React Router + provider dari `providers.tsx` merender routes.

**Acceptance criteria:**
- [ ] Aplikasi memakai React Router v6.
- [ ] Route `/` dan empat route placeholder terdaftar.
- [ ] Halaman Dashboard kosong tampil tanpa error saat aplikasi dijalankan.
- [ ] Tidak ada error saat navigasi.

**Bergantung pada:** T14, T16
**Ukuran:** S

---

## T17 — Komponen `Sidebar`

**Tujuan:** Menampilkan navigasi utama dengan state collapse.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/Sidebar.tsx` dengan props `isCollapsed`, `onToggle`, `activeRoute`.
2. Lebar terbuka **280px**, menciut **72px** (ikon saja).
3. Item: Dashboard (`/`), Proyek (`/projects`), Keuangan (`/finance`), To-Do (`/todos`), Pengaturan (`/settings`).
4. Active state highlight; state collapse dari `useUIStore`.
5. Tambahkan `Sidebar` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [ ] Lebar berubah 280px ↔ 72px saat toggle.
- [ ] 5 item navigasi tampil dan bisa diklik.
- [ ] Item aktif ter-highlight.
- [ ] State collapse bertahan setelah restart.
- [ ] `Sidebar` tampil di halaman Dashboard.

**Bergantung pada:** T13, T14, T22a
**Ukuran:** M

---

## T18 — Komponen `MetricCard`

**Tujuan:** Menampilkan satu metrik Dashboard.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/MetricCard.tsx` dengan props `title`, `value`, `icon`, `trend?`, `color?` (SPEC 3.2).
2. Komponen presentational murni (tanpa state).
3. Tambahkan `MetricCard` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [ ] Props sesuai SPEC 3.2.
- [ ] Nilai uang memakai `formatRupiah()`.
- [ ] Tampil rapi di grid 4 kolom.
- [ ] `MetricCard` tampil di halaman Dashboard.

**Bergantung pada:** T10, T13, T22a
**Ukuran:** S

---

## T19 — Komponen `ProjectCard`

**Tujuan:** Menampilkan ringkasan satu proyek.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/ProjectCard.tsx` dengan props `project: ProjectWithStats`.
2. Tampilkan nama, progress %, deadline (`formatDate`), badge status, budget terpakai vs total (`formatRupiah`).
3. Tambahkan `ProjectCard` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [ ] Semua field SPEC 3.3 tampil.
- [ ] Progress dan budget memakai data dari `ProjectWithStats`.
- [ ] Badge status memakai `Badge`.
- [ ] `ProjectCard` tampil di halaman Dashboard.

**Bergantung pada:** T07, T10, T11, T13, T22a
**Ukuran:** S

---

## T20 — Komponen `ProjectCardList`

**Tujuan:** Menampilkan daftar proyek dari store.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/ProjectCardList.tsx`.
2. Ambil data via `useProjectsSummary()` dan render `ProjectCard` untuk setiap item.
3. Tangani state kosong/loading.
4. Tambahkan `ProjectCardList` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [ ] Semua proyek dari store tampil.
- [ ] Urutan sesuai query (aktif dulu, lalu deadline).
- [ ] State kosong/loading ditangani.
- [ ] `ProjectCardList` tampil di halaman Dashboard.

**Bergantung pada:** T16, T19, T22a
**Ukuran:** S

---

## T21 — Komponen `CashflowChart`

**Tujuan:** Menampilkan grafik arus kas 6 bulan.

**Langkah kerja:**
1. Buat `src/features/dashboard/components/CashflowChart.tsx` dengan props `data: CashflowPoint[]`.
2. Recharts `AreaChart` dua seri: pemasukan (`--status-info`) dan pengeluaran (`--status-danger`).
3. Sumbu X memakai `getMonthLabel` (format Indonesia); tooltip menampilkan kedua nilai; legend bisa toggle seri.
4. Tambahkan `CashflowChart` ke halaman Dashboard (`src/features/dashboard/DashboardPage.tsx`).

**Acceptance criteria:**
- [ ] Grafik tampil dengan 6 titik bulan.
- [ ] Label bulan berformat Indonesia (mis. "Nov 26").
- [ ] Tooltip menampilkan pemasukan dan pengeluaran.
- [ ] Legend bisa menyembunyikan/menampilkan seri.
- [ ] `CashflowChart` tampil di halaman Dashboard.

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
- [ ] Aplikasi memakai React Router v6 dan provider dari `providers.tsx`.
- [ ] Layout dasar (Sidebar + konten `flex-1`) tampil.
- [ ] Tidak ada error saat navigasi.

**Bergantung pada:** T17, T18, T19, T20, T21
**Ukuran:** S

---

## T23 — Komposisi halaman Dashboard

**Tujuan:** Merangkai seluruh komponen Dashboard di route `/`.

**Langkah kerja:**
1. Pasang 4 `MetricCard` di halaman Dashboard (Total Proyek Aktif, Total Tugas Terbuka, Pengeluaran Bulan Ini, Pemasukan Bulan Ini) memakai `useDashboardMetrics()` + `formatRupiah()` untuk nilai uang.
2. Panggil `fetchAll()` saat mount.
3. Layout desktop-first: sidebar tetap, konten `flex-1`, 4 kolom MetricCard.

**Acceptance criteria:**
- [ ] Route `/` menampilkan sidebar + 4 metrik + daftar proyek + grafik.
- [ ] Data termuat dari SQLite saat mount.
- [ ] Layout sesuai SPEC (4 kolom, sidebar 280px/72px).

**Bergantung pada:** T22b
**Ukuran:** M

---

## T24 — Halaman placeholder

**Tujuan:** Menyediakan tujuan navigasi untuk menu non-MVP.

**Langkah kerja:**
1. Buat halaman placeholder untuk `/projects`, `/finance`, `/todos`, `/settings` memakai `PlaceholderPage`.
2. Tampilkan teks "Segera hadir".

**Acceptance criteria:**
- [ ] Empat route menampilkan "Segera hadir".
- [ ] Navigasi dari Sidebar berfungsi.
- [ ] Tidak ada fitur tambahan di halaman ini.

**Bergantung pada:** T13, T17, T22b
**Ukuran:** S

---

## T25 — Verifikasi migrasi & seed data

**Tujuan:** Memastikan data seed termuat benar di aplikasi.

**Langkah kerja:**
1. Jalankan aplikasi dari database kosong (hapus file `flowspace.db` bila ada). Catatan: `flowspace.db` berada di folder data aplikasi (`%APPDATA%\<identifier-aplikasi>`), bukan di folder proyek.
2. Periksa jumlah data: 4 proyek, 15 tugas, 36 transaksi.
3. Periksa `CashflowChart` menampilkan 6 bulan dan metrik bulan berjalan terisi.
4. Pastikan tidak ada transaksi bulan berjalan bertanggal masa depan.

**Acceptance criteria:**
- [ ] 4 proyek, 15 tugas, 36 transaksi termuat.
- [ ] Grafik menampilkan tepat 6 bulan.
- [ ] Tidak ada tanggal masa depan di bulan berjalan.
- [ ] Migrasi hanya berjalan sekali (restart tidak menggandakan data).

**Bergantung pada:** T06, T09, T23
**Ukuran:** S

---

## T26 — Verifikasi akhir & build MSI

**Tujuan:** Memastikan kualitas lolos dan menghasilkan installer.

**Langkah kerja:**
1. Jalankan `npm run lint`.
2. Jalankan `npx tsc --noEmit`.
3. Jalankan `npm test` (coverage store + utils > 50%).
4. Jalankan `npm run tauri build`.
5. Pastikan file MSI dihasilkan.

**Acceptance criteria:**
- [ ] Lint bersih.
- [ ] Typecheck lolos (tanpa `any`).
- [ ] Semua tes lolos; coverage store + utils > 50%.
- [ ] `npm run tauri build` menghasilkan installer MSI.

**Bergantung pada:** T23, T24, T25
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
| T24 | Halaman placeholder | S | T13, T17, T22b |
| T25 | Verifikasi migrasi & seed data | S | T06, T09, T23 |
| T26 | Verifikasi akhir & build MSI | M | T23, T24, T25 |
