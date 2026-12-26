import { useState } from "react";
import { openBackup, type RestoreResult, restoreBackup, saveBackup } from "@/api/backup";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { formatDate } from "@/shared/utils/dateHelpers";
import { type Backup, type BackupData, parseBackup } from "./backupFormat";

function describe(projects: number, tasks: number, transactions: number): string {
  return `${projects} proyek, ${tasks} tugas, dan ${transactions} transaksi`;
}

export function BackupCard() {
  const lastBackupAt = useUIStore((state) => state.lastBackupAt);
  const setLastBackupAt = useUIStore((state) => state.setLastBackupAt);
  const showToast = useUIStore((state) => state.showToast);

  const fetchAll = useDashboardStore((state) => state.fetchAll);
  const projects = useDashboardStore((state) => state.projectsSummary);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<(Backup & { name: string }) | null>(null);
  const [restored, setRestored] = useState<RestoreResult | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = () =>
    run(async () => {
      const location = await saveBackup();
      if (location === null) return;
      setLastBackupAt(new Date().toISOString());
      showToast("Cadangan disimpan.");
    });

  const handleChoose = () =>
    run(async () => {
      const file = await openBackup();
      if (file === null) return;
      setChosen(null);
      setChosen({ ...parseBackup(file.contents), name: file.name });
    });

  const handleRestore = (data: BackupData) =>
    run(async () => {
      setRestored(await restoreBackup(data));
      setChosen(null);
      await fetchAll();
      showToast("Data dipulihkan.");
    });

  const handleUndo = (data: BackupData) =>
    run(async () => {
      await restoreBackup(data);
      setRestored(null);
      await fetchAll();
      showToast("Pemulihan diurungkan.");
    });

  return (
    <Card variant="default" padding="none" className="p-5 xl:col-span-2">
      <h2 className="text-lg font-semibold text-fg-primary">Cadangan data</h2>
      <p className="mt-1 text-[13px] text-fg-secondary">
        Simpan semua proyek, tugas, dan transaksi ke satu file. Taruh filenya di luar laptop ini,
        misalnya di flashdisk.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={handleSave} disabled={busy}>
          Buat cadangan
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={handleChoose} disabled={busy}>
          Pulihkan dari file
        </Button>
        <p className="ml-1 text-[13px] text-fg-secondary">
          {lastBackupAt
            ? `Cadangan terakhir: ${formatDate(lastBackupAt)}`
            : "Belum pernah membuat cadangan."}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-status-danger">
          {error}
        </p>
      )}

      {chosen && (
        <section
          aria-label="Konfirmasi pemulihan"
          className="mt-4 rounded-2xl bg-bg-elevated p-4 text-sm text-fg-primary"
        >
          <p className="break-words font-semibold">Ganti semua data dengan isi {chosen.name}?</p>
          <dl className="mt-2 space-y-1 text-[13px]">
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-fg-secondary">Isi cadangan {formatDate(chosen.createdAt)}:</dt>
              <dd>
                {describe(
                  chosen.data.projects.length,
                  chosen.data.tasks.length,
                  chosen.data.transactions.length,
                )}
              </dd>
            </div>
            <div className="flex flex-wrap gap-x-2">
              <dt className="text-fg-secondary">Data sekarang:</dt>
              <dd>{describe(projects.length, tasks.length, transactions.length)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-[13px] text-fg-secondary">
            Data sekarang disalin dulu sebelum diganti.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => handleRestore(chosen.data)}
              disabled={busy}
            >
              Ganti data
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setChosen(null)}
              disabled={busy}
            >
              Batal
            </Button>
          </div>
        </section>
      )}

      {restored && (
        <section
          aria-label="Hasil pemulihan"
          className="mt-4 rounded-2xl bg-bg-elevated p-4 text-sm text-fg-primary"
        >
          <p className="font-semibold">Data sudah diganti dengan isi cadangan.</p>
          <p className="mt-1 break-all text-[13px] text-fg-secondary">
            Salinan data sebelumnya: {restored.copy}
          </p>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="mt-3"
            onClick={() => handleUndo(restored.previous)}
            disabled={busy}
          >
            Urungkan pemulihan
          </Button>
        </section>
      )}
    </Card>
  );
}
