# FlowSpace Desktop

## Tujuan
Dashboard pribadi untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop.

## Desain
Acuan visual: `UI.jpg` (tema gelap near-black, aksen oranye-merah `#ff4f2a`, label UI bahasa Inggris).
Token warna aktual ada di `src/index.css`.

## Tech Stack
- Tauri 2 (`productName`: FlowSpace)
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

## Komponen dari Desain
Sidebar (6 item, collapsible 280px/72px), TopBar, MetricCard, SummaryMetrics (3 kartu),
ProgressRing, ProjectCard, ProjectCardList, CashflowChart, TodoList, UpcomingDeadlines,
BudgetMeter. Halaman: `ProjectsPage`, `FinancePage`, `TasksPage`, `AnalyticsPage`, `SettingsPage`.

## Status
Semua tiket T01–T26 selesai. Verifikasi terakhir: lint bersih, typecheck lolos, 20 tes lolos,
coverage statements 64,87%, build MSI & NSIS `FlowSpace_0.1.0` berhasil.

## Belum Ada (Post-MVP)
- CSV import transaksi
- Backup/restore database
- Kategori custom
- Sort/filter/pagination daftar transaksi
- Kotak search di TopBar masih dekoratif
