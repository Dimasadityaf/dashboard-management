import { Bell, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { searchEverything } from "@/features/dashboard/globalSearch";
import { buildNotifications } from "@/features/dashboard/notifications";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import {
  circleButtonClass,
  focusRingClass,
  popoverClass,
  popoverItemClass,
} from "@/shared/components/uiStyles";
import { formatLongDate, getGreeting } from "@/shared/utils/dateHelpers";

const CREATE_ACTIONS = [
  { label: "Proyek baru", to: "/projects" },
  { label: "Transaksi baru", to: "/finance" },
  { label: "Tugas baru", to: "/todos" },
];

type OpenMenu = "create" | "search" | "notifications" | null;

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

export function TopBar() {
  const profileName = useUIStore((state) => state.profileName);
  const profilePlan = useUIStore((state) => state.profilePlan);
  const firstName = profileName.trim().split(/\s+/)[0];
  const now = new Date();

  const projects = useDashboardStore((state) => state.projectsSummary);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);
  const metrics = useDashboardStore((state) => state.metrics);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => searchEverything(query, { projects, transactions, tasks }),
    [query, projects, transactions, tasks],
  );
  const notifications = useMemo(
    () => buildNotifications({ metrics, projectsSummary: projects, tasks }),
    [metrics, projects, tasks],
  );

  const toggleMenu = (menu: Exclude<OpenMenu, null>) => {
    setQuery("");
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  useEffect(() => {
    if (openMenu === "search") searchRef.current?.focus();
  }, [openMenu]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if (event.key === "/" && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setOpenMenu("search");
      }

      if (event.key === "Escape") {
        setQuery("");
        setOpenMenu(null);
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!toolsRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <header className="flex min-h-[56px] items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="truncate text-[28px] font-semibold leading-[34px]">
          {getGreeting(now)}
          {firstName ? `, ${firstName}` : ""}!
        </h1>
        <p className="text-sm leading-5 text-fg-secondary">{formatLongDate(now)}</p>
      </div>

      <div ref={toolsRef} className="flex shrink-0 items-center gap-3 pt-1">
        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu("create")}
            aria-expanded={openMenu === "create"}
            aria-haspopup="menu"
            className={`flex h-11 items-center gap-2 rounded-full bg-accent-primary pl-4 pr-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover ${focusRingClass}`}
          >
            <Plus size={24} aria-hidden="true" />
            Buat baru
          </button>
          {openMenu === "create" && (
            <div role="menu" aria-label="Buat baru" className={`${popoverClass} w-44`}>
              {CREATE_ACTIONS.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  role="menuitem"
                  onClick={() => setOpenMenu(null)}
                  className={popoverItemClass}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => toggleMenu("search")}
            aria-label="Cari"
            aria-expanded={openMenu === "search"}
            title="Cari (/)"
            className={`${circleButtonClass} bg-bg-surface hover:bg-bg-elevated`}
          >
            <Search size={24} aria-hidden="true" />
          </button>
          {openMenu === "search" && (
            <div className={`${popoverClass} w-[360px]`}>
              <input
                ref={searchRef}
                type="search"
                aria-label="Cari proyek, transaksi, atau tugas"
                placeholder="Cari proyek, transaksi, atau tugas"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-10 w-full rounded-xl bg-bg-elevated px-3 text-sm placeholder:text-fg-secondary focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query.trim() &&
                (results.length === 0 ? (
                  <p role="status" className="px-3 pb-2 pt-4 text-[13px] text-fg-secondary">
                    Tidak ada hasil untuk &quot;{query.trim()}&quot;.
                  </p>
                ) : (
                  <ul aria-label="Hasil pencarian" className="mt-2 max-h-80 overflow-y-auto">
                    {results.map((result) => (
                      <li key={result.id}>
                        <Link
                          to={result.to}
                          onClick={() => setOpenMenu(null)}
                          className={popoverItemClass}
                        >
                          <span className="block truncate">{result.label}</span>
                          <span className="flex justify-between gap-3 text-xs font-normal text-fg-secondary">
                            <span className="truncate">{result.meta}</span>
                            <span className="shrink-0">{result.group}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            aria-label="Notifikasi"
            aria-haspopup="menu"
            aria-expanded={openMenu === "notifications"}
            onClick={() => toggleMenu("notifications")}
            className={`${circleButtonClass} bg-bg-surface hover:bg-bg-elevated`}
          >
            <Bell size={24} aria-hidden="true" />
            {notifications.length > 0 && (
              <span
                className="absolute left-[25px] top-[11px] h-[9px] w-[9px] rounded-full bg-notice"
                aria-hidden="true"
              />
            )}
          </button>
          {openMenu === "notifications" && (
            <div role="menu" aria-label="Daftar notifikasi" className={`${popoverClass} w-80`}>
              {notifications.length === 0 ? (
                <p className="px-3 py-3 text-[13px] text-fg-secondary">Belum ada notifikasi.</p>
              ) : (
                <ul className="max-h-80 overflow-y-auto">
                  {notifications.map((notification) => (
                    <li key={notification.id}>
                      <Link
                        to={notification.to}
                        role="menuitem"
                        onClick={() => setOpenMenu(null)}
                        className={popoverItemClass}
                      >
                        <span className="block truncate">{notification.title}</span>
                        <span
                          className={`block text-xs font-normal ${
                            notification.tone === "danger"
                              ? "text-status-danger"
                              : "text-fg-secondary"
                          }`}
                        >
                          {notification.detail}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <Link
          to="/settings"
          aria-label={`Profil ${profileName}`}
          title={`${profileName}, ${profilePlan}`}
          className={`${circleButtonClass} bg-border-default text-sm font-semibold hover:bg-border-strong`}
        >
          {initialsOf(profileName)}
        </Link>
      </div>
    </header>
  );
}
