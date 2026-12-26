# FlowSpace Desktop

Dashboard pribadi offline-first untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop Windows.

## Fitur

| Menu | Isi |
|---|---|
| **Dashboard** | Ringkasan tugas dan proyek, grafik Arus kas 6 bulan, cincin Progres (tugas, anggaran, proyek), Tenggat berikutnya dengan checkbox, Perlu dikejar (tugas terlambat) + tambah tugas cepat, Proyek berjalan, Transaksi terakhir. TopBar berisi sapaan, Buat baru, pencarian, notifikasi, dan avatar. |
| **Proyek** | CRUD proyek (nama, deskripsi, tanggal mulai, deadline, status, budget, warna), progress dari tugas, budget terpakai dari transaksi. |
| **Keuangan** | CRUD transaksi pemasukan/pengeluaran (tanggal, deskripsi, jumlah, kategori, catatan, proyek opsional), ringkasan bulan berjalan. |
| **Tugas** | CRUD tugas (judul, proyek, status, prioritas, deadline, deskripsi), toggle selesai. |
| **Analitik** | Total 6 bulan (pemasukan, pengeluaran, sisa), persentase tugas selesai, grafik arus kas, transaksi terakhir, pengeluaran per kategori bulan berjalan, progres proyek. |
| **Pengaturan** | Profil (nama & label paket, tersimpan di localStorage), cadangan data ke file dan pemulihannya, info data lokal dan jumlah baris database. |

Label UI memakai bahasa Indonesia dan tema terang monokrom mengikuti `design/flowspace-clean.png` (sumber `design/flowspace-clean.figcraft`). Format uang `Rp 1.250.000`, bentuk ringkas `4,7 jt`.

![Desain Dashboard FlowSpace](design/flowspace-clean.png)

**v1.1:** ikon & metadata FlowSpace, quick-add langsung tampil di To-Do, loading/error state + toast di semua halaman, search global TopBar (shortcut `/`, Esc), dan dropdown notifikasi (tenggat ≤ 7 hari / terlambat + pengeluaran melebihi pemasukan).

**Belum dirilis:** desain baru di semua halaman dan cadangan data (lihat `CHANGELOG.md`). Kalender bulanan dari v1.1 diganti daftar Tenggat berikutnya dan Perlu dikejar.

## Tech Stack

- Tauri 2 (`productName`: FlowSpace, package Cargo: `flowspace`, versi 1.1.0, identifier: `com.flowspace.desktop`; ikon sumber `assets/icon.svg` → `icon.png`)
- React 19 + TypeScript + Vite 8
- Tailwind CSS 3 + lucide-react + Recharts 2 + date-fns 3
- Font Inter lewat `@fontsource-variable/inter` (ikut dalam aplikasi, tetap tampil saat offline)
- Zustand 4 (`dashboardStore`, `uiStore` dengan persist)
- React Router v6
- SQLite lokal via `tauri-plugin-sql` (file `flowspace.db`)
- Biome (lint + format), Vitest + Testing Library

## Menjalankan

```bash
npm install
npm run tauri dev      # mode pengembangan desktop (SQLite)
npm run dev            # Vite dev: di Tauri pakai SQLite, di browser otomatis mode web
npm run dev:web        # buka mode web di browser (localStorage + seed contoh)
```

### Mode Web (Browser)
- Di browser biasa (`window.__TAURI_INTERNALS__` tidak ada), `src/api/db.ts` otomatis memakai adapter `src/api/webDb.ts`.
- Data disimpan di `localStorage` key `flowspace-web-db-v1`, dengan seed contoh 4 proyek / 15 tugas / 36 transaksi (tanggal relatif bulan berjalan).
- CRUD dan persistensi setelah reload berjalan; mode Tauri tetap memakai SQLite.
- Reset data web: jalankan `localStorage.removeItem("flowspace-web-db-v1")` di console browser lalu reload (seed dibuat ulang).

## Verifikasi

```bash
npm run lint           # Biome check
npx tsc --noEmit       # typecheck
npm test               # 64 tes (12 file)
npm run coverage       # coverage Vitest (statements 78,84%)
```

## Build Installer Windows

```bash
npm run tauri build
```

Hasil:
- `src-tauri/target/release/bundle/msi/FlowSpace_1.1.0_x64_en-US.msi`
- `src-tauri/target/release/bundle/nsis/FlowSpace_1.1.0_x64-setup.exe`
- `src-tauri/target/release/flowspace.exe` (binary release)

## Database

- Lokasi: `%APPDATA%\com.flowspace.desktop\flowspace.db`
- Migrasi otomatis saat app start: `src/db/migrations/001_init.sql`, `002_add_indexes.sql`, `003_seed.sql` (seed hanya jalan sekali).
- Seed: 4 proyek, 15 tugas, 36 transaksi (6 bulan, tanggal relatif terhadap bulan berjalan).

## Cadangan Data

Pengaturan → Cadangan data menyimpan semua proyek, tugas, dan transaksi ke satu file JSON (`flowspace-2026-12-26.json`). Profil tidak ikut. Simpan filenya di luar laptop.

"Pulihkan dari file" mengganti semua data dengan isi cadangan. Data yang ada disalin dulu ke `%APPDATA%\com.flowspace.desktop\cadangan\`; salinan ini tidak dihapus otomatis dan bisa dipulihkan dengan cara yang sama. Di mode web, salinannya diunduh dan juga disimpan di browser (key `flowspace-web-db-v1-sebelum-pulihkan`); browser tidak memberi tahu bila unduhan dibatalkan, jadi periksa filenya.

## Struktur Singkat

```
src/
├── app/            # App, routes, providers
├── api/db.ts       # wrapper SQL (select + CRUD), dispatch Tauri vs web
├── api/webDb.ts    # adapter mode web (localStorage + seed)
├── api/backup.ts   # simpan, buka, dan pulihkan cadangan
├── db/             # koneksi, migrasi SQL, query builder
├── features/
│   ├── dashboard/  # komponen, store, dashboardMetrics (view model), types
│   ├── projects/   # ProjectsPage
│   ├── finance/    # FinancePage
│   ├── tasks/      # TasksPage
│   ├── analytics/  # AnalyticsPage
│   └── settings/   # SettingsPage, BackupCard, backupFormat
└── shared/         # komponen dasar (Button, Card, Badge, formStyles, uiStyles), utils, constants
```

## Dokumen

- `PRD.md` — produk & UI/UX
- `SPEC.md` — spesifikasi teknis & skema data
- `CONTEXT.md` — ringkasan konteks & keputusan
- `TICKETS.md` — riwayat tiket implementasi
- `CHANGELOG.md` — ringkasan perubahan per rilis
