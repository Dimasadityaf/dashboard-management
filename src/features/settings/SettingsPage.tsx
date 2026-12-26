import { type FormEvent, useState } from "react";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { DataFeedback } from "@/shared/components/DataFeedback";
import { inputClass, labelClass, pageContainerClass } from "@/shared/components/formStyles";
import { BackupCard } from "./BackupCard";

export default function SettingsPage() {
  const profileName = useUIStore((state) => state.profileName);
  const profilePlan = useUIStore((state) => state.profilePlan);
  const setProfile = useUIStore((state) => state.setProfile);
  const showToast = useUIStore((state) => state.showToast);

  const projects = useDashboardStore((state) => state.projectsSummary);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);

  const [name, setName] = useState(profileName);
  const [plan, setPlan] = useState(profilePlan);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setProfile(trimmed, plan.trim() || "Member");
    showToast("Profil disimpan.");
  };

  return (
    <div className={pageContainerClass}>
      <header>
        <h1 className="text-[28px] font-semibold leading-[34px] text-fg-primary">Pengaturan</h1>
        <p className="text-sm leading-5 text-fg-secondary">
          Atur profil, cadangkan data, dan lihat ringkasan data lokal.
        </p>
      </header>

      <DataFeedback hasData={projects.length > 0 || tasks.length > 0 || transactions.length > 0} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-lg font-semibold text-fg-primary">Profil</h2>
          <p className="mt-1 text-[13px] text-fg-secondary">
            Tampil di sapaan dan avatar Dashboard.
          </p>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className={labelClass} htmlFor="settings-name">
                Nama tampilan
              </label>
              <input
                id="settings-name"
                className={inputClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama Anda"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="settings-plan">
                Label paket
              </label>
              <input
                id="settings-plan"
                className={inputClass}
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                placeholder="Misalnya Pro Member"
              />
            </div>
            <Button type="submit" size="sm" disabled={!name.trim()}>
              Simpan profil
            </Button>
          </form>
        </Card>

        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-lg font-semibold text-fg-primary">Tentang dan data lokal</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Aplikasi</dt>
              <dd className="font-medium text-fg-primary">FlowSpace Desktop 1.1.0</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Penyimpanan</dt>
              <dd className="font-medium text-fg-primary">SQLite lokal (flowspace.db)</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Proyek</dt>
              <dd className="font-medium text-fg-primary">{projects.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Tugas</dt>
              <dd className="font-medium text-fg-primary">{tasks.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Transaksi</dt>
              <dd className="font-medium text-fg-primary">{transactions.length}</dd>
            </div>
          </dl>
          <p className="mt-5 border-t border-bg-elevated pt-4 text-[13px] text-fg-secondary">
            Semua data tersimpan di perangkat ini, tanpa login dan tanpa sinkronisasi cloud.
          </p>
        </Card>

        <BackupCard />
      </div>
    </div>
  );
}
