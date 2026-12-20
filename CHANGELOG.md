# Changelog

Semua perubahan penting FlowSpace Desktop dicatat di file ini.

## [Unreleased]

### Added
- Mode web di browser: `src/api/webDb.ts` menyimpan proyek/tugas/transaksi di `localStorage` (`flowspace-web-db-v1`) dengan seed contoh 4 proyek / 15 tugas / 36 transaksi; `api/db.ts` otomatis memilih adapter ini saat `__TAURI_INTERNALS__` tidak tersedia (Tauri tetap SQLite).
- Script `npm run dev:web` untuk membuka aplikasi di browser.
- Tes adapter web (`src/api/webDb.test.ts`): total 38 tes lolos (9 file), coverage statements 75,08%.

## [1.1.0] - 2026-12-20

Rilis ini menyelesaikan tiket V01–V04 di `TICKETS.md` (Fase v1.1 — Perbaikan & Post-MVP).

### Added
- Ikon FlowSpace baru (huruf F oranye di kotak gelap) di `src-tauri/icons/`; sumber di `assets/icon.svg` dan `assets/icon.png`.
- Search global di TopBar: mencocokkan proyek, transaksi, dan tugas dari data SQLite (maks 8 hasil, dropdown link ke halaman terkait).
- Shortcut `/` untuk fokus ke kotak search dan `Esc` untuk membersihkan hasil/menutup menu.
- Dropdown notifikasi di lonceng TopBar: deadline tugas/proyek ≤ 7 hari (termasuk overdue) dan peringatan over budget bulan ini; klik item membuka halaman terkait.
- Kalender `Upcoming Deadlines` bisa pindah bulan dan menandai deadline tugas/proyek di bulan yang sesuai.
- Loading state dan error state di Dashboard, Projects, Finances, Tasks, Analytics, Settings (`DataFeedback`).
- Toast singkat untuk simpan/hapus/quick-add/toggle/settings (`ToastHost`, auto-hilang 3 detik, bisa ditutup).

### Changed
- Tugas quick-add dari Dashboard langsung tampil di urutan atas To-Do List Dashboard.
- Metadata aplikasi bukan bawaan scaffold lagi: `src-tauri/Cargo.toml` memakai package `flowspace`, deskripsi dan authors FlowSpace; versi `1.1.0` di `package.json`, `src-tauri/Cargo.toml`, dan `src-tauri/tauri.conf.json`.
- Halaman Settings menampilkan versi `FlowSpace Desktop 1.1.0`; logo Sidebar mengikuti ikon F baru.
- Hapus data di Projects/Finances/Tasks kini menangani error dan memberi toast gagal.

### Verification
- `npm run lint` (Biome) lolos.
- `npx tsc --noEmit` lolos.
- `npm test`: 34 tes lolos (8 file).
- Coverage statements 73,59% (branches 66,08%, functions 69,77%, lines 72,81%).
- `npm run tauri build` menghasilkan `FlowSpace_1.1.0_x64_en-US.msi` dan `FlowSpace_1.1.0_x64-setup.exe`.

## [0.1.0] - 2026-12-18

- Rilis awal: 6 menu fungsional (Dashboard, Projects, Finances, Tasks & To-Do, Analytics, Settings) dengan SQLite lokal, seed data, dan installer MSI/NSIS (lihat tiket T01–T26).
