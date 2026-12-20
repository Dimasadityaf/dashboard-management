import { format } from "date-fns";
import { Bell, Calendar, ChevronDown, Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { searchEverything } from "@/features/dashboard/globalSearch";
import { buildNotifications } from "@/features/dashboard/notifications";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { useUIStore } from "@/features/dashboard/store/uiStore";

const CREATE_ACTIONS = [
  { label: "New Project", to: "/projects" },
  { label: "New Transaction", to: "/finance" },
  { label: "New Task", to: "/todos" },
];

type OpenMenu = "create" | "notifications" | null;

export function TopBar() {
  const profileName = useUIStore((state) => state.profileName);
  const firstName = profileName.trim().split(/\s+/)[0] || "there";
  const today = format(new Date(), "EEEE, MMM d, yyyy");

  const projects = useDashboardStore((state) => state.projectsSummary);
  const tasks = useDashboardStore((state) => state.tasks);
  const transactions = useDashboardStore((state) => state.transactions);
  const metrics = useDashboardStore((state) => state.metrics);

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const results = useMemo(
    () => searchEverything(query, { projects, transactions, tasks }),
    [query, projects, transactions, tasks],
  );
  const notifications = useMemo(
    () => buildNotifications({ metrics, projectsSummary: projects, tasks }),
    [metrics, projects, tasks],
  );
  const showResults = query.trim().length > 0;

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
        searchRef.current?.focus();
      }

      if (event.key === "Escape") {
        setQuery("");
        searchRef.current?.blur();
        setOpenMenu(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 px-8 pb-2 pt-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-fg-primary">
          Good morning, {firstName}!
        </h1>
        <p className="mt-1 text-xs text-fg-secondary">{today}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative">
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-secondary"
          />
          <input
            ref={searchRef}
            type="search"
            aria-label="Search"
            placeholder="Search projects, finances, tasks..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setOpenMenu(null)}
            className="h-10 w-[280px] max-w-full rounded-lg border border-border-default bg-bg-surface pl-9 pr-10 text-xs text-fg-primary placeholder:text-fg-secondary/70 focus:border-accent-primary/60 focus:outline-none focus:ring-2 focus:ring-accent-primary/30"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border-default px-1.5 py-0.5 text-[10px] text-fg-secondary">
            /
          </kbd>

          {showResults && (
            <div className="absolute left-0 z-30 mt-2 w-[360px] max-w-[calc(100vw-4rem)] overflow-hidden rounded-lg border border-border-default bg-bg-elevated shadow-xl">
              {results.length === 0 ? (
                <p role="status" className="px-3 py-3 text-xs text-fg-secondary">
                  No results for &quot;{query.trim()}&quot;.
                </p>
              ) : (
                <ul aria-label="Search results" className="max-h-80 overflow-y-auto py-1">
                  {results.map((result) => (
                    <li key={result.id}>
                      <Link
                        to={result.to}
                        onClick={() => setQuery("")}
                        className="flex flex-col gap-0.5 px-3 py-2 text-xs hover:bg-bg-surface focus-visible:bg-bg-surface focus-visible:outline-none"
                      >
                        <span className="truncate font-medium text-fg-primary">{result.label}</span>
                        <span className="flex items-center justify-between gap-3 text-[10px] text-fg-secondary">
                          <span className="truncate">{result.meta}</span>
                          <span className="shrink-0 text-accent-primary">{result.group}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-haspopup="menu"
            aria-expanded={openMenu === "notifications"}
            onClick={() =>
              setOpenMenu((current) => (current === "notifications" ? null : "notifications"))
            }
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-border-default bg-bg-surface text-fg-secondary transition-colors hover:bg-bg-elevated hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
          >
            <Bell size={17} aria-hidden="true" />
            {notifications.length > 0 && (
              <span
                className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-accent-primary"
                aria-hidden="true"
              />
            )}
          </button>
          {openMenu === "notifications" && (
            <div
              role="menu"
              aria-label="Notifications list"
              className="absolute right-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-lg border border-border-default bg-bg-elevated py-1 shadow-xl"
            >
              <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-secondary">
                Notifications
              </p>
              {notifications.length === 0 ? (
                <p className="px-3 py-3 text-xs text-fg-secondary">No new notifications.</p>
              ) : (
                <ul className="max-h-80 overflow-y-auto">
                  {notifications.map((notification) => (
                    <li key={notification.id}>
                      <Link
                        to={notification.to}
                        role="menuitem"
                        onClick={() => setOpenMenu(null)}
                        className="flex flex-col gap-0.5 px-3 py-2 hover:bg-bg-surface focus-visible:bg-bg-surface focus-visible:outline-none"
                      >
                        <span className="flex items-center gap-2 text-xs font-medium text-fg-primary">
                          <span
                            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                              notification.tone === "danger"
                                ? "bg-status-danger"
                                : "bg-accent-primary"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate">{notification.title}</span>
                        </span>
                        <span className="pl-3.5 text-[11px] text-fg-secondary">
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
          to="/"
          aria-label="Calendar"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-default bg-bg-surface text-fg-secondary transition-colors hover:bg-bg-elevated hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          <Calendar size={17} aria-hidden="true" />
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpenMenu((current) => (current === "create" ? null : "create"))}
            aria-expanded={openMenu === "create"}
            aria-haspopup="menu"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            <Plus size={16} aria-hidden="true" />
            Create Now
            <ChevronDown size={14} aria-hidden="true" className="opacity-80" />
          </button>
          {openMenu === "create" && (
            <div
              role="menu"
              className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-lg border border-border-default bg-bg-elevated py-1 shadow-xl"
            >
              {CREATE_ACTIONS.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  role="menuitem"
                  onClick={() => setOpenMenu(null)}
                  className="block px-3 py-2 text-xs text-fg-primary hover:bg-bg-surface"
                >
                  {action.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
