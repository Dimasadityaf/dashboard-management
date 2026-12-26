# Changelog

Semua perubahan penting FlowSpace Desktop dicatat di file ini.

## [Unreleased]

### Added
- Cadangan data di Pengaturan: simpan semua proyek, tugas, dan transaksi ke satu file, pulihkan dari file dengan konfirmasi, dan urungkan. Data yang ada disalin otomatis sebelum diganti (V07).
- Desain baru "clean" di semua halaman, acuan `design/flowspace-clean.png`: tema terang monokrom, kartu bersudut besar, sidebar mengambang, logo F hitam.
- Dashboard: kartu Ringkasan, Arus kas, Progres (tiga cincin), Tenggat berikutnya, Perlu dikejar, Proyek berjalan, dan Transaksi terakhir; muat tanpa scroll di 1280×800.
- Kartu "Tambah tugas" berubah menjadi form singkat (judul, tenggat, prioritas) langsung di Dashboard.
- Tombol "Urungkan" di toast setelah tugas diselesaikan dari Dashboard.
- Daftar proyek aktif di sidebar.
- Font Inter dibundel lewat `@fontsource-variable/inter`.
- Mode web di browser: `src/api/webDb.ts` menyimpan proyek/tugas/transaksi di `localStorage` (`flowspace-web-db-v1`) dengan seed contoh 4 proyek / 15 tugas / 36 transaksi; `api/db.ts` otomatis memilih adapter ini saat `__TAURI_INTERNALS__` tidak tersedia (Tauri tetap SQLite).
- Script `npm run dev:web` untuk membuka aplikasi di browser.
- Tes adapter web (`src/api/webDb.test.ts`).

### Changed
- Seluruh label, pesan, dan tanggal di aplikasi kini berbahasa Indonesia; sapaan mengikuti jam.
- Pencarian TopBar menjadi tombol yang membuka panel (shortcut `/` tetap berlaku); menu tertutup saat klik di luar.
- Profil pindah dari bawah sidebar ke avatar di TopBar; lebar sidebar 280px menjadi 200px (ciut tetap 72px).
- Persentase anggaran bisa menampilkan nilai di atas 100% saat pengeluaran melebihi pemasukan.
- Kolom tanggal di semua form dibatasi sampai tahun 9999; sebelumnya tahun sampai enam angka ikut tersimpan.
- Token warna memakai channel RGB sehingga warna transparan Tailwind (latar badge, ring fokus) benar-benar tampil.

### Removed
- Kalender bulanan, filter to-do, dan Financial Budget Meter di Dashboard, beserta komponennya (`UpcomingDeadlines`, `TodoList`, `BudgetMeter`, `SummaryMetrics`, `MetricCard`, `ProgressRing`, `ProjectCard`, `ProjectCardList`). Pengeluaran per kategori tetap ada di Analitik.
- File yang tidak dipakai lagi: `UI.jpg` (acuan tema gelap), `public/tauri.svg`, `src/features/dashboard/hooks/`, dan `src/shared/types/`.

### Verification
- Lint dan typecheck lolos; 64 tes frontend (12 file) dan 5 tes Rust lolos; coverage statements 78,84% (branches 67,25%, functions 79,13%, lines 78,53%).
- Cadangan dan pemulihan diuji di aplikasi desktop dengan database terpisah, termasuk file rusak dan kegagalan di tengah pemulihan.
- `npm run tauri build` membuat ulang installer MSI & NSIS dengan desain baru; nomor versi masih 1.1.0. Installer ini belum memuat cadangan data.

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
