-- 003_seed.sql
-- Runs once via migration.
-- 4 Projects (mixed status) - dates relative to 'now'
INSERT INTO projects (id, name, description, start_date, deadline, status, total_budget, color) VALUES
('p1', 'Website Redesign', 'Redesain website perusahaan',
 date('now','start of month','-5 months','+10 days'),
 date('now','start of month','+6 months','-5 days'), 'aktif', 50000000, '#FF6B35'),
('p2', 'Mobile App', 'Aplikasi mobile internal',
 date('now','start of month','-4 months','+5 days'),
 date('now','start of month','+8 months','-10 days'), 'aktif', 75000000, '#58A6FF'),
('p3', 'API Integration', 'Integrasi payment gateway',
 date('now','start of month','-8 months','+3 days'),
 date('now','start of month','-1 months','-2 days'), 'selesai', 30000000, '#3FB950'),
('p4', 'Legacy Migration', 'Migrasi sistem lama',
 date('now','start of month','-11 months','+7 days'),
 date('now','start of month','-2 months','-3 days'), 'dihentikan', 20000000, '#F85149');

-- 15 Tasks (spread across projects) - deadlines relative to 'now'
INSERT INTO tasks (id, title, description, status, priority, deadline, project_id) VALUES
('t1', 'Design system setup', 'Setup design tokens & components', 'done', 'tinggi',
 date('now','start of month','-4 months','+15 days'), 'p1'),
('t2', 'Homepage redesign', 'Hero, features, testimonials', 'in-progress', 'tinggi',
 date('now','start of month','+2 months','+10 days'), 'p1'),
('t3', 'Dashboard UI', 'Admin dashboard layout', 'todo', 'sedang',
 date('now','start of month','+3 months','+5 days'), 'p1'),
('t4', 'Auth flow', 'Login, register, forgot password', 'done', 'tinggi',
 date('now','start of month','+2 months','+1 days'), 'p2'),
('t5', 'Push notifications', 'FCM setup & templates', 'todo', 'sedang',
 date('now','start of month','+5 months','+5 days'), 'p2'),
('t6', 'Offline sync', 'SQLite sync engine', 'in-progress', 'tinggi',
 date('now','start of month','+6 months','+15 days'), 'p2'),
('t7', 'Payment SDK', 'Integrate Midtrans SDK', 'done', 'tinggi',
 date('now','start of month','-2 months','+15 days'), 'p3'),
('t8', 'Webhook handler', 'Handle payment callbacks', 'done', 'sedang',
 date('now','start of month','-1 months','+15 days'), 'p3'),
('t9', 'Refund flow', 'Process refunds via API', 'done', 'rendah',
 date('now','start of month','-1 months','+2 days'), 'p3'),
('t10', 'Data audit', 'Audit legacy database', 'done', 'tinggi',
 date('now','start of month','-7 months','+15 days'), 'p4'),
('t11', 'Migration scripts', 'Write ETL scripts', 'in-progress', 'tinggi',
 date('now','start of month','-4 months','+15 days'), 'p4'),
('t12', 'User training', 'Train staff on new system', 'todo', 'sedang',
 date('now','start of month','-3 months','+15 days'), 'p4'),
('t13', 'Standalone task 1', 'Personal admin', 'done', 'rendah',
 date('now','start of month','+1 months','+1 days'), NULL),
('t14', 'Standalone task 2', 'Learning React', 'in-progress', 'sedang',
 date('now','start of month','+3 months','+1 days'), NULL),
('t15', 'Standalone task 3', 'Portfolio update', 'todo', 'rendah',
 date('now','start of month','+5 months','+1 days'), NULL);

-- Transactions: 6 months (exact), income + expense, some linked to projects
-- Columns: (id, date, description, amount, type, category, notes, project_id)
-- Amounts in Rupiah (INTEGER, no decimals)
-- 'Investasi' as expense category changed to 'Lainnya'

-- Month -5 (5 months ago)
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx1',  date('now','start of month','-5 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx2',  date('now','start of month','-5 months','+10 days'), 'Freelance Project A', 8000000, 'pemasukan', 'Freelance', '', 'p1'),
('tx3',  date('now','start of month','-5 months','+12 days'), 'Beli domain & hosting', 500000, 'pengeluaran', 'Belanja', '', 'p1'),
('tx4',  date('now','start of month','-5 months','+15 days'), 'Makan siang meeting', 300000, 'pengeluaran', 'Makanan', '', 'p1'),
('tx5',  date('now','start of month','-5 months','+20 days'), 'Transport project', 450000, 'pengeluaran', 'Transport', '', 'p2'),
('tx6',  date('now','start of month','-5 months','+25 days'), 'Beli saham', 2000000, 'pengeluaran', 'Lainnya', '', NULL);

-- Month -4
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx7',  date('now','start of month','-4 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx8',  date('now','start of month','-4 months','+10 days'), 'Bonus project selesai', 5000000, 'pemasukan', 'Freelance', '', 'p3'),
('tx9',  date('now','start of month','-4 months','+15 days'), 'Hadiah natal team', 1200000, 'pengeluaran', 'Hiburan', '', 'p1'),
('tx10', date('now','start of month','-4 months','+18 days'), 'Software license', 2500000, 'pengeluaran', 'Belanja', '', 'p2'),
('tx11', date('now','start of month','-4 months','+22 days'), 'Tagihan listrik', 800000, 'pengeluaran', 'Tagihan', '', NULL),
('tx12', date('now','start of month','-4 months','+27 days'), 'Makan malam team', 900000, 'pengeluaran', 'Makanan', '', 'p3');

-- Month -3
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx13', date('now','start of month','-3 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx14', date('now','start of month','-3 months','+8 days'),  'Freelance Project B', 12000000, 'pemasukan', 'Freelance', '', 'p2'),
('tx15', date('now','start of month','-3 months','+12 days'), 'Beli laptop baru', 15000000, 'pengeluaran', 'Belanja', '', NULL),
('tx16', date('now','start of month','-3 months','+15 days'), 'Meeting klien', 400000, 'pengeluaran', 'Makanan', '', 'p1'),
('tx17', date('now','start of month','-3 months','+20 days'), 'Transport', 600000, 'pengeluaran', 'Transport', '', 'p2'),
('tx18', date('now','start of month','-3 months','+25 days'), 'Kesehatan checkup', 1500000, 'pengeluaran', 'Kesehatan', '', NULL);

-- Month -2
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx19', date('now','start of month','-2 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx20', date('now','start of month','-2 months','+10 days'), 'Dividen investasi', 3000000, 'pemasukan', 'Investasi', '', NULL),
('tx21', date('now','start of month','-2 months','+14 days'), 'Valentine dinner', 800000, 'pengeluaran', 'Makanan', '', NULL),
('tx22', date('now','start of month','-2 months','+18 days'), 'Server hosting', 1200000, 'pengeluaran', 'Tagihan', '', 'p1'),
('tx23', date('now','start of month','-2 months','+22 days'), 'Beli buku', 350000, 'pengeluaran', 'Pendidikan', '', NULL),
('tx24', date('now','start of month','-2 months','+27 days'), 'Parkir & tol', 250000, 'pengeluaran', 'Transport', '', NULL);

-- Month -1
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx25', date('now','start of month','-1 months','+5 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx26', date('now','start of month','-1 months','+10 days'), 'Freelance Project C', 9000000, 'pemasukan', 'Freelance', '', 'p1'),
('tx27', date('now','start of month','-1 months','+15 days'), 'Team building', 3000000, 'pengeluaran', 'Hiburan', '', 'p2'),
('tx28', date('now','start of month','-1 months','+20 days'), 'Beli monitor', 4500000, 'pengeluaran', 'Belanja', '', NULL),
('tx29', date('now','start of month','-1 months','+25 days'), 'Tagihan internet', 500000, 'pengeluaran', 'Tagihan', '', NULL),
('tx30', date('now','start of month','-1 months','+27 days'), 'Obat & vitamin', 600000, 'pengeluaran', 'Kesehatan', '', NULL);

-- Month 0 (current month) - offsets +1/+2 days only (no future dates)
INSERT INTO transactions (id, date, description, amount, type, category, notes, project_id) VALUES
('tx31', date('now','start of month','+1 days'),  'Gaji', 15000000, 'pemasukan', 'Gaji', '', NULL),
('tx32', date('now','start of month','+2 days'), 'Freelance urgent', 7000000, 'pemasukan', 'Freelance', '', 'p3'),
('tx33', date('now','start of month','+1 days'), 'Makan team', 1100000, 'pengeluaran', 'Makanan', '', 'p1'),
('tx34', date('now','start of month','+2 days'), 'Transport airport', 550000, 'pengeluaran', 'Transport', '', 'p2'),
('tx35', date('now','start of month','+1 days'), 'Subscription tools', 800000, 'pengeluaran', 'Tagihan', '', NULL),
('tx36', date('now','start of month','+2 days'), 'Beli reksadana', 5000000, 'pengeluaran', 'Lainnya', '', NULL);
