import { type FormEvent, useState } from "react";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import { Button } from "@/shared/components/Button";
import { Card } from "@/shared/components/Card";
import { inputClass, labelClass, pageContainerClass } from "@/shared/components/formStyles";

export default function SettingsPage() {
  const profileName = useUIStore((state) => state.profileName);
  const profilePlan = useUIStore((state) => state.profilePlan);
  const setProfile = useUIStore((state) => state.setProfile);

  const projects = useDashboardStore((state) => state.projectsSummary);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);

  const [name, setName] = useState(profileName);
  const [plan, setPlan] = useState(profilePlan);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setProfile(trimmed, plan.trim() || "Member");
    setSaved(true);
  };

  return (
    <div className={pageContainerClass}>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-fg-primary">Settings</h1>
        <p className="mt-1 text-xs text-fg-secondary">
          Manage your profile and review local application data.
        </p>
      </header>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-base font-semibold text-fg-primary">Profile</h2>
          <p className="mt-1 text-[11px] text-fg-secondary">
            Shown on the sidebar and dashboard greeting.
          </p>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className={labelClass} htmlFor="settings-name">
                Display name
              </label>
              <input
                id="settings-name"
                className={inputClass}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
                placeholder="Your name"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="settings-plan">
                Plan label
              </label>
              <input
                id="settings-plan"
                className={inputClass}
                value={plan}
                onChange={(e) => {
                  setPlan(e.target.value);
                  setSaved(false);
                }}
                placeholder="e.g. Pro Member"
              />
            </div>
            {saved && (
              <p role="status" className="text-xs text-status-success">
                Profile saved.
              </p>
            )}
            <Button type="submit" size="sm" disabled={!name.trim()}>
              Save Profile
            </Button>
          </form>
        </Card>

        <Card variant="default" padding="none" className="p-5">
          <h2 className="text-base font-semibold text-fg-primary">About &amp; Local Data</h2>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Application</dt>
              <dd className="font-medium text-fg-primary">FlowSpace Desktop 0.1.0</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Storage</dt>
              <dd className="font-medium text-fg-primary">Local SQLite (flowspace.db)</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Projects</dt>
              <dd className="font-medium text-fg-primary">{projects.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Tasks</dt>
              <dd className="font-medium text-fg-primary">{tasks.length}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-fg-secondary">Transactions</dt>
              <dd className="font-medium text-fg-primary">{transactions.length}</dd>
            </div>
          </dl>
          <p className="mt-5 border-t border-border-default pt-4 text-[11px] text-fg-secondary">
            All data is stored offline on this device. No login and no cloud sync.
          </p>
        </Card>
      </div>
    </div>
  );
}
