# FlowSpace Desktop

## Tujuan
Dashboard pribadi untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop.

## Desain
Acuan visual: `UI.jpg` (tema gelap near-black, aksen oranye-merah `#ff4f2a`, label UI bahasa Inggris).
Token warna aktual ada di `src/index.css`.

## Tech Stack
- Tauri 2 (`productName`: FlowSpace, package Cargo: `flowspace`, versi 1.1.0, identifier `com.flowspace.desktop`)
- Ikon: `assets/icon.svg` → `assets/icon.png` → `npx tauri icon` ke `src-tauri/icons/`
- React 19 + TypeScript + Vite
- Tailwind CSS 3 + lucide-react
- Recharts
- Zustand 4 + React Router v6
- SQLite (tauri-plugin-sql)
- Biome, Vitest + Testing Library

## Keputusan
- Pengguna: pribadi (satu orang)
- Platform: Windows
- Tanpa login dan tanpa cloud (offline penuh)
- Data disimpan lokal di SQLite (`%APPDATA%\com.flowspace.desktop\flowspace.db`)
- Label UI bahasa Inggris (`Dashboard`, `Projects`, `Finances`, `Tasks & To-Do`, `Analytics`, `Settings`), format uang Rupiah (`formatRupiah`)
- Semua menu utama sudah fungsional dengan data SQLite (bukan placeholder)
- Input keuangan manual lewat form; CSV import belum dibuat (post-MVP)
- Form memakai controlled React state + validasi manual (tanpa React Hook Form/Zod)
- Tema gelap saja, mengikuti `UI.jpg`
- Search global TopBar mencocokkan proyek, transaksi, dan tugas dari `dashboardStore` (data SQLite) via `searchEverything()`; shortcut `/` fokus, Esc menutup hasil
- Notifikasi lonceng dihitung di `buildNotifications()`: deadline tugas/proyek ≤ 7 hari (termasuk overdue) + status over budget bulan ini
- Kalender `UpcomingDeadlines` bisa pindah bulan; event memakai daftar tanggal ISO (`calendarEventDates`)
- Loading/error setiap halaman lewat `DataFeedback`; feedback simpan/hapus/sukses/gagal lewat `ToastHost` (`uiStore.showToast`, auto-hilang 3 detik)
- Quick-add Dashboard (`deadline: null`) diurutkan di atas To-Do List Dashboard agar langsung terlihat
- Versi rilis 1.1.0 di `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`
- Mode web (V05): di browser biasa (`__TAURI_INTERNALS__` tidak ada) `api/db.ts` memakai `api/webDb.ts` (localStorage key `flowspace-web-db-v1`, seed 4/15/36); Tauri tetap SQLite; script `npm run dev:web`

## Komponen dari Desain
Sidebar (6 item, collapsible 280px/72px), TopBar (search global + dropdown notifikasi),
MetricCard, SummaryMetrics (3 kartu), ProgressRing, ProjectCard, ProjectCardList,
CashflowChart, TodoList, UpcomingDeadlines (multi-bulan), BudgetMeter, DataFeedback, ToastHost.
Halaman: `ProjectsPage`, `FinancePage`, `TasksPage`, `AnalyticsPage`, `SettingsPage`.
Modul logika: `dashboardMetrics.ts`, `globalSearch.ts`, `notifications.ts`.

## Status
Semua tiket T01–T26 dan V01–V04 selesai. Verifikasi terakhir (2026-12-20): lint bersih,
typecheck lolos, 34 tes lolos (8 file), coverage statements 73,59%, build MSI & NSIS
`FlowSpace_1.1.0` berhasil.

## Status
Semua tiket T01–T26, V01–V04, dan V05 selesai. Verifikasi terakhir (2026-12-20): lint bersih,
typecheck lolos, 38 tes lolos (9 file), coverage statements 75,08%, build MSI & NSIS
`FlowSpace_1.1.0` berhasil; mode web diverifikasi di Chromium via `npm run dev` (seed, CRUD, reload, search, tanpa error console).

## Belum Ada (Post-MVP)
- CSV import transaksi
- Backup/restore database
- Kategori custom
- Sort/filter/pagination daftar transaksi & tugas
- Drag-drop to-do / Kanban
- CI/CD & code-sign installer
