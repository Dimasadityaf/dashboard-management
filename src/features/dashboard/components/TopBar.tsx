import { format } from "date-fns";
import { Bell, Calendar, ChevronDown, Plus, Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useUIStore } from "@/features/dashboard/store/uiStore";

const CREATE_ACTIONS = [
  { label: "New Project", to: "/projects" },
  { label: "New Transaction", to: "/finance" },
  { label: "New Task", to: "/todos" },
];

export function TopBar() {
  const profileName = useUIStore((state) => state.profileName);
  const firstName = profileName.trim().split(/\s+/)[0] || "there";
  const today = format(new Date(), "EEEE, MMM d, yyyy");
  const [menuOpen, setMenuOpen] = useState(false);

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
            type="search"
            aria-label="Search"
            placeholder="Search projects, finances, tasks..."
            className="h-10 w-[280px] max-w-full rounded-lg border border-border-default bg-bg-surface pl-9 pr-10 text-xs text-fg-primary placeholder:text-fg-secondary/70 focus:border-accent-primary/60 focus:outline-none focus:ring-2 focus:ring-accent-primary/30"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border-default px-1.5 py-0.5 text-[10px] text-fg-secondary">
            /
          </kbd>
        </div>

        <Link
          to="/todos"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-border-default bg-bg-surface text-fg-secondary transition-colors hover:bg-bg-elevated hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          <Bell size={17} aria-hidden="true" />
          <span
            className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-accent-primary"
            aria-hidden="true"
          />
        </Link>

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
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary"
          >
            <Plus size={16} aria-hidden="true" />
            Create Now
            <ChevronDown size={14} aria-hidden="true" className="opacity-80" />
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-lg border border-border-default bg-bg-elevated py-1 shadow-xl"
            >
              {CREATE_ACTIONS.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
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
