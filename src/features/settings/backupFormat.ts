import { isValid, parseISO } from "date-fns";
import type {
  ProjectWithStats,
  TaskPriority,
  TaskStatus,
  TransactionWithProject,
} from "@/features/dashboard/types";

const APP_ID = "flowspace";
const BACKUP_VERSION = 1;

export interface BackupProject {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  deadline: string;
  status: ProjectWithStats["status"];
  totalBudget: number;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackupTask {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BackupTransaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionWithProject["type"];
  category: string;
  notes: string | null;
  projectId: string | null;
  createdAt: string;
}

export interface BackupData {
  projects: BackupProject[];
  tasks: BackupTask[];
  transactions: BackupTransaction[];
}

export interface Backup {
  createdAt: string;
  data: BackupData;
}

export function serializeBackup(data: BackupData, createdAt = new Date()): string {
  return JSON.stringify(
    { app: APP_ID, version: BACKUP_VERSION, createdAt: createdAt.toISOString(), data },
    null,
    2,
  );
}

type Fields = Record<string, unknown>;

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const FIELD_LABELS: Record<string, string> = {
  name: "nama",
  title: "judul",
  description: "deskripsi",
  startDate: "tanggal mulai",
  deadline: "tenggat",
  date: "tanggal",
  totalBudget: "anggaran",
  amount: "jumlah",
  type: "jenis",
  category: "kategori",
  priority: "prioritas",
  color: "warna",
  notes: "catatan",
};

/**
 * Tahun boleh sampai enam angka karena kolom tanggal di form pernah menerimanya. Data yang sudah
 * tersimpan di aplikasi harus selalu bisa dicadangkan, walaupun tahunnya salah ketik.
 */
function isCalendarDate(value: string): boolean {
  const match = /^(\d{4,6})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Pembaca satu baris data; setiap kegagalan menyebut baris dan kolom yang bermasalah. */
function rowReader(value: unknown, label: string) {
  const fail = (field: string): never => {
    throw new Error(
      `Cadangan tidak bisa dipakai: ${label}, bagian "${FIELD_LABELS[field] ?? field}" tidak sah.`,
    );
  };
  const row: Fields = isFields(value) ? value : fail("isi");

  const text = (field: string): string => {
    const found = row[field];
    return typeof found === "string" ? found : fail(field);
  };
  const optionalText = (field: string): string | null => (row[field] == null ? null : text(field));
  const date = (field: string): string => {
    const found = text(field);
    return isCalendarDate(found) ? found : fail(field);
  };

  return {
    text,
    optionalText,
    date,
    id: (): string => text("id") || fail("id"),
    optionalDate: (field: string): string | null => (row[field] == null ? null : date(field)),
    /** Rupiah selalu bilangan bulat. */
    rupiah: (field: string, minimum: number): number => {
      const found = row[field];
      return Number.isSafeInteger(found) && Number(found) >= minimum ? Number(found) : fail(field);
    },
    oneOf: <T extends string>(field: string, allowed: readonly T[]): T =>
      allowed.find((option) => option === row[field]) ?? fail(field),
  };
}

type RowReader = ReturnType<typeof rowReader>;

function readRows<T extends { id: string }>(
  value: unknown,
  label: string,
  nameField: string,
  read: (row: RowReader) => T,
): T[] {
  if (!Array.isArray(value)) {
    throw new Error(`Cadangan tidak bisa dipakai: daftar ${label.toLowerCase()} tidak ada.`);
  }
  const ids = new Set<string>();
  return value.map((item, index) => {
    // Nama lebih mudah dicari di aplikasi daripada nomor urut di file.
    const name = isFields(item) ? item[nameField] : undefined;
    const rowLabel =
      typeof name === "string" && name ? `${label} "${name}"` : `${label} ke-${index + 1}`;
    const row = read(rowReader(item, rowLabel));
    if (ids.has(row.id)) {
      throw new Error(`Cadangan tidak bisa dipakai: ${rowLabel} memakai id yang sama dua kali.`);
    }
    ids.add(row.id);
    return row;
  });
}

/** Memeriksa isi file cadangan sampai ke tiap baris sebelum menyentuh data yang ada. */
export function parseBackup(contents: string): Backup {
  let file: unknown;
  try {
    file = JSON.parse(contents.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("File tidak bisa dibaca. Isinya rusak atau bukan cadangan FlowSpace.");
  }
  if (!isFields(file) || file.app !== APP_ID || !isFields(file.data)) {
    throw new Error("File ini bukan cadangan FlowSpace.");
  }
  if (typeof file.version === "number" && file.version > BACKUP_VERSION) {
    throw new Error("Cadangan ini dibuat oleh FlowSpace yang lebih baru. Perbarui aplikasi dulu.");
  }
  if (file.version !== BACKUP_VERSION) {
    throw new Error("Versi cadangan ini tidak dikenali.");
  }
  if (typeof file.createdAt !== "string" || !isValid(parseISO(file.createdAt))) {
    throw new Error("Cadangan tidak bisa dipakai: tanggal pembuatannya tidak sah.");
  }

  const projects = readRows<BackupProject>(file.data.projects, "Proyek", "name", (row) => ({
    id: row.id(),
    name: row.text("name"),
    description: row.optionalText("description"),
    startDate: row.date("startDate"),
    deadline: row.date("deadline"),
    status: row.oneOf("status", ["aktif", "selesai", "dihentikan"]),
    totalBudget: row.rupiah("totalBudget", 0),
    color: row.text("color"),
    createdAt: row.text("createdAt"),
    updatedAt: row.text("updatedAt"),
  }));

  // Tautan ke proyek yang tidak ada di cadangan dilepas, sama seperti saat proyek dihapus.
  const projectIds = new Set(projects.map((project) => project.id));
  const readProjectId = (row: RowReader): string | null => {
    const projectId = row.optionalText("projectId");
    return projectId !== null && projectIds.has(projectId) ? projectId : null;
  };

  const tasks = readRows<BackupTask>(file.data.tasks, "Tugas", "title", (row) => ({
    id: row.id(),
    title: row.text("title"),
    description: row.optionalText("description"),
    status: row.oneOf("status", ["todo", "in-progress", "done"]),
    priority: row.oneOf("priority", ["tinggi", "sedang", "rendah"]),
    deadline: row.optionalDate("deadline"),
    projectId: readProjectId(row),
    createdAt: row.text("createdAt"),
    updatedAt: row.text("updatedAt"),
  }));

  const transactions = readRows<BackupTransaction>(
    file.data.transactions,
    "Transaksi",
    "description",
    (row) => ({
      id: row.id(),
      date: row.date("date"),
      description: row.text("description"),
      amount: row.rupiah("amount", 1),
      type: row.oneOf("type", ["pemasukan", "pengeluaran"]),
      category: row.text("category"),
      notes: row.optionalText("notes"),
      projectId: readProjectId(row),
      createdAt: row.text("createdAt"),
    }),
  );

  return { createdAt: file.createdAt, data: { projects, tasks, transactions } };
}
