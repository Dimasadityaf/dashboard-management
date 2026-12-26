import { invoke } from "@tauri-apps/api/core";
import { format } from "date-fns";
import { getDb } from "../db/connection";
import { projectQueries } from "../db/queries/projects";
import { taskQueries } from "../db/queries/tasks";
import { transactionQueries } from "../db/queries/transactions";
import {
  type BackupData,
  type BackupProject,
  type BackupTask,
  type BackupTransaction,
  parseBackup,
  serializeBackup,
} from "../features/settings/backupFormat";
import { isWebMode } from "./db";
import * as webDb from "./webDb";

export interface OpenedBackup {
  name: string;
  contents: string;
}

export interface RestoreResult {
  /** Data sebelum pemulihan, dipakai untuk mengurungkan. */
  previous: BackupData;
  /** Lokasi salinan otomatis; di mode web nama file unduhannya. */
  copy: string;
}

async function exportData(): Promise<BackupData> {
  if (isWebMode()) return webDb.exportData();
  const db = await getDb();
  const [projects, tasks, transactions] = await Promise.all([
    db.select<BackupProject[]>(projectQueries.exportAll),
    db.select<BackupTask[]>(taskQueries.exportAll),
    db.select<BackupTransaction[]>(transactionQueries.exportAll),
  ]);
  return { projects, tasks, transactions };
}

function download(fileName: string, contents: string): void {
  const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Unduhan dimulai setelah klik selesai diproses, jadi URL-nya dilepas belakangan.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Menolak file yang hurufnya rusak, bukan menggantinya diam-diam dengan tanda tanya. */
function decodeText(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("File tidak bisa dibaca. Isinya rusak atau bukan cadangan FlowSpace.");
  }
}

function pickFileInBrowser(): Promise<OpenedBackup | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("cancel", () => resolve(null));
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      file
        .arrayBuffer()
        .then((bytes) => resolve({ name: file.name, contents: decodeText(bytes) }))
        .catch(reject);
    });
    input.click();
  });
}

/** Perintah Tauri menolak dengan string, sedangkan halaman mengharapkan `Error`. */
async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    throw error instanceof Error ? error : new Error(String(error));
  }
}

/** Mengembalikan lokasi file, atau `null` bila pengguna membatalkan. */
export async function saveBackup(): Promise<string | null> {
  const contents = serializeBackup(await exportData());
  // Cadangan yang tidak bisa dipulihkan lebih baik ketahuan sekarang daripada saat dibutuhkan.
  parseBackup(contents);
  const fileName = `flowspace-${format(new Date(), "yyyy-MM-dd")}.json`;
  if (isWebMode()) {
    download(fileName, contents);
    return fileName;
  }
  return call<string | null>("save_backup", { fileName, contents });
}

/** Mengembalikan isi file, atau `null` bila pengguna membatalkan. */
export async function openBackup(): Promise<OpenedBackup | null> {
  return isWebMode() ? pickFileInBrowser() : call<OpenedBackup | null>("open_backup");
}

/** Mengganti semua data setelah data sekarang disalin lebih dulu. */
export async function restoreBackup(data: BackupData): Promise<RestoreResult> {
  const previous = await exportData();
  const currentName = `sebelum-pulihkan-${format(new Date(), "yyyy-MM-dd-HHmmss")}.json`;
  const currentContents = serializeBackup(previous);
  if (isWebMode()) {
    // Browser bisa memblokir unduhan tanpa memberi tahu, jadi salinan yang pasti ada di replaceData.
    await webDb.replaceData(data);
    download(currentName, currentContents);
    return { previous, copy: currentName };
  }
  const copy = await call<string>("restore_backup", { data, currentName, currentContents });
  return { previous, copy };
}
