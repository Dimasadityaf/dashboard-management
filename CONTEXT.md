# FlowSpace Desktop

## Tujuan
Dashboard pribadi untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop.

## Desain
Acuan visual: `design/flowspace-clean.png` (sumber `design/flowspace-clean.figcraft`): tema terang monokrom, kartu putih dan arang, label UI bahasa Indonesia, font Inter.
Palet aktual ada di `src/index.css` (channel RGB, dipakai lewat `tailwind.config.js`); daftar lengkap token dan pemakaiannya ada di `PRD.md`:
- Latar `#DEDEE1` dengan gambar `src/assets/latar.svg`, kartu putih `#FFFFFF`, isian dan hover `#EDEDEF`
- Kartu gelap, tombol utama, dan menu aktif `#242426`; teks utama `#1D1D1F`, teks redup `#56565C`
- Garis `#C4C4C9` dan `#9C9CA3`
- Titik notifikasi `#FF4F2A`
- Merah bata `#B93210`: terlambat, pengeluaran, prioritas tinggi, proyek dihentikan, hapus, error
- Hijau `#1E6B3A`: nominal pemasukan, prioritas rendah, proyek selesai
- Cokelat `#7A5200`: prioritas sedang; biru abu `#3D4A5C`: badge proyek aktif dan pemasukan

Di luar token itu ada warna penanda proyek yang dipilih pengguna (`PROJECT_COLORS` di `src/shared/constants/colors.ts`), tampil sebagai titik dan bar progres di halaman Proyek serta bar di Analitik.
Logo di dalam aplikasi hitam; ikon taskbar/installer masih huruf F oranye di kotak gelap.

## Tech Stack
- Tauri 2 (`productName`: FlowSpace, package Cargo: `flowspace`, versi 1.1.0, identifier `com.flowspace.desktop`)
- Ikon: `assets/icon.svg` → `assets/icon.png` → `npx tauri icon` ke `src-tauri/icons/`
- React 19 + TypeScript + Vite
- Tailwind CSS 3 + lucide-react
- Recharts
- Font Inter: `@fontsource-variable/inter` (dibundel, tanpa CDN)
- Zustand 4 + React Router v6
- SQLite (tauri-plugin-sql)
- Biome, Vitest + Testing Library

## Keputusan
- Pengguna: pribadi (satu orang)
- Platform: Windows
- Tanpa login dan tanpa cloud (offline penuh)
- Data disimpan lokal di SQLite (`%APPDATA%\com.flowspace.desktop\flowspace.db`)
- Label UI bahasa Indonesia (`Dashboard`, `Proyek`, `Keuangan`, `Tugas`, `Analitik`, `Pengaturan`), format uang Rupiah (`formatRupiah`, ringkas `formatCompact`)
- Route tetap: `/`, `/projects`, `/finance`, `/todos`, `/analytics`, `/settings`
- Semua menu utama sudah fungsional dengan data SQLite (bukan placeholder)
- Input keuangan manual lewat form; CSV import belum dibuat (post-MVP)
- Form memakai controlled React state + validasi manual (tanpa React Hook Form/Zod)
- Tema terang saja, mengikuti `design/flowspace-clean.png`
- Dashboard muat tanpa scroll di jendela bawaan 1280×800; di jendela lebih besar baris kartu ikut meninggi, di bawah 1180px kartu bertumpuk
- Pencarian global: tombol lingkaran di TopBar membuka panel; mencocokkan proyek, transaksi, dan tugas dari `dashboardStore` via `searchEverything()`; shortcut `/` membuka, Esc atau klik di luar menutup
- Notifikasi lonceng dihitung di `buildNotifications()`: tenggat tugas/proyek ≤ 7 hari (termasuk terlambat) + pengeluaran melebihi pemasukan bulan ini
- Kalender bulanan dan filter to-do dihapus dari Dashboard; penggantinya `UpcomingTasks` (4 tenggat terdekat) dan `OverdueTasks` (2 tugas paling lama terlambat)
- Tugas selesai langsung hilang dari Dashboard, jadi toast-nya membawa tombol "Urungkan" (tampil 7 detik)
- Sapaan mengikuti jam: pagi (04–10), siang (11–14), sore (15–17), malam
- Tombol ciutkan sidebar muncul di tepi sidebar saat kursor di atasnya atau saat difokus keyboard; selalu terlihat ketika sidebar ciut
- Loading/error setiap halaman lewat `DataFeedback`; feedback simpan/hapus/sukses/gagal lewat `ToastHost` (`uiStore.showToast`, auto-hilang 3 detik)
- Tambah tugas cepat di Dashboard mengisi tenggat hari ini secara default supaya tugas langsung tampil di Tenggat berikutnya; tenggat boleh dikosongkan
- Versi rilis 1.1.0 di `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`
- Mode web (V05): di browser biasa (`__TAURI_INTERNALS__` tidak ada) `api/db.ts` memakai `api/webDb.ts` (localStorage key `flowspace-web-db-v1`, seed 4/15/36); Tauri tetap SQLite; script `npm run dev:web`

- Cadangan data (V07): file JSON berversi (`app`, `version`, `createdAt`, `data`), diperiksa `parseBackup()`; penggantian isi database lewat perintah Rust `restore_backup` dalam satu transaksi, karena `tauri-plugin-sql` tidak bisa menjamin transaksi antar-panggilan dari JavaScript
- Dialog file memakai crate `rfd` langsung. `tauri-plugin-dialog` jangan dipasang selama halaman memakai `window.confirm`: plugin itu menggantinya dengan versi async, sehingga konfirmasi hapus selalu dianggap disetujui

## Komponen dari Desain
Dashboard: Sidebar (5 menu + Proyek aktif + Pengaturan, collapsible 200px/72px), TopBar, SummaryCard,
CashflowChart, ProgressCard, UpcomingTasks, OverdueTasks, AddTaskCard, ActiveProjects,
RecentTransactions, serta Rings dan SectionHeader sebagai bagian yang dipakai ulang.
Bersama: Button, Card, Badge, DataFeedback, ToastHost, `formStyles.ts`, `uiStyles.ts`.
Halaman: `ProjectsPage`, `FinancePage`, `TasksPage`, `AnalyticsPage`, `SettingsPage`.
Modul logika: `dashboardMetrics.ts`, `globalSearch.ts`, `notifications.ts`, `backupFormat.ts`.

## Status
Tiket T01–T26 dan V01–V07 selesai, kecuali installer baru untuk V07. Verifikasi terakhir (2026-12-26, V07): lint bersih, typecheck lolos,
64 tes frontend (12 file) dan 5 tes Rust lolos, coverage statements 78,84%; cadangan dan pemulihan diuji di aplikasi desktop dengan database terpisah.
Verifikasi V06 (2026-12-23): build web (`vite build`) berhasil,
tampilan dibandingkan dengan gambar desain di Chromium 1280×800, dan Dashboard dibuka di jendela Tauri dengan data SQLite.
Installer MSI & NSIS `FlowSpace_1.1.0` dibuat ulang 2026-12-23 dengan desain baru (nomor versi tetap 1.1.0); aplikasi dari MSI sudah dijalankan dan keenam halaman terbuka tanpa error. Installer ini belum memuat V07.

## Belum Ada (Post-MVP)
- CSV import transaksi
- Kategori custom
- Sort/filter/pagination daftar transaksi & tugas
- Drag-drop to-do / Kanban
- CI/CD & code-sign installer
