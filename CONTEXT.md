# FlowSpace Desktop

## Tujuan
Dashboard pribadi untuk mengelola proyek, keuangan, dan to-do dalam satu aplikasi desktop.

## Desain
Acuan visual: `nama-gambar.jpg` (tema gelap, aksen oranye-merah).

## Tech Stack
- Tauri 2
- React + TypeScript + Vite
- Tailwind CSS
- Recharts
- SQLite (tauri-plugin-sql)

## Keputusan
- Pengguna: pribadi (satu orang)
- Platform: Windows
- Tanpa login dan tanpa cloud (offline penuh)
- Data disimpan lokal di SQLite

## Belum Diputuskan
- Scope MVP (halaman mana dulu): ...
- Input keuangan (manual atau impor CSV): ...

## Komponen dari Desain
Sidebar, MetricCard, ProjectCard, CashflowChart, TransactionList,
TodoList, DeadlineCalendar, BudgetMeter