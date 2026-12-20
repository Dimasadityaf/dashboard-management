# FlowSpace Desktop

Dashboard pribadi offline-first untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop Windows.

## Fitur

| Menu | Isi |
|---|---|
| **Dashboard** | Ringkasan (Active Projects, Today's Tasks, Financial Health), search global + notifikasi di TopBar, daftar proyek aktif, grafik Cashflow 6 bulan + ringkasan Finance Budget, To-Do List (filter + quick add + checkbox), kalender Upcoming Deadlines multi-bulan, Financial Budget Meter. |
| **Projects** | CRUD proyek (nama, deskripsi, tanggal mulai, deadline, status, budget, warna), progress dari tugas, budget terpakai dari transaksi. |
| **Finances** | CRUD transaksi pemasukan/pengeluaran (tanggal, deskripsi, jumlah, kategori, catatan, proyek opsional), ringkasan bulan berjalan. |
| **Tasks & To-Do** | CRUD tugas (judul, proyek, status, prioritas, deadline, deskripsi), toggle selesai. |
| **Analytics** | Total 6 bulan (income, expenses, net), task completion, grafik cashflow, pengeluaran per kategori bulan berjalan, progress proyek. |
| **Settings** | Profil (nama & plan label, tersimpan di localStorage), info data lokal dan jumlah baris database. |

Label UI memakai bahasa Inggris mengikuti desain `UI.jpg`. Format uang `Rp 1.250.000`.

**v1.1:** ikon & metadata FlowSpace, quick-add langsung tampil di To-Do, loading/error state + toast di semua halaman, search global TopBar (shortcut `/`, Esc), kalender multi-bulan, dan dropdown notifikasi (deadline ≤ 7 hari / overdue + over budget).

## Tech Stack

- Tauri 2 (`productName`: FlowSpace, package Cargo: `flowspace`, versi 1.1.0, identifier: `com.flowspace.desktop`; ikon sumber `assets/icon.svg` → `icon.png`)
- React 19 + TypeScript + Vite 8
- Tailwind CSS 3 + lucide-react + Recharts 2 + date-fns 3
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
npm test               # 38 tes (9 file)
npm run coverage       # coverage Vitest (statements 75,08%)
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

## Struktur Singkat

```
src/
├── app/            # App, routes, providers
├── api/db.ts       # wrapper SQL (select + CRUD), dispatch Tauri vs web
├── api/webDb.ts    # adapter mode web (localStorage + seed)
├── db/             # koneksi, migrasi SQL, query builder
├── features/
│   ├── dashboard/  # komponen, store, hooks, dashboardMetrics (view model), types
│   ├── projects/   # ProjectsPage
│   ├── finance/    # FinancePage
│   ├── tasks/      # TasksPage
│   ├── analytics/  # AnalyticsPage
│   └── settings/   # SettingsPage
└── shared/         # komponen dasar (Button, Card, Badge, formStyles), utils, constants, types
```

## Dokumen

- `PRD.md` — produk & UI/UX
- `SPEC.md` — spesifikasi teknis & skema data
- `CONTEXT.md` — ringkasan konteks & keputusan
- `TICKETS.md` — riwayat tiket implementasi
- `CHANGELOG.md` — ringkasan perubahan per rilis
