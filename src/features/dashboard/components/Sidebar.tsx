import {
  BarChart3,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Folder,
  Home,
  type LucideIcon,
  Settings,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useUIStore } from "@/features/dashboard/store/uiStore";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  activeRoute: string;
}

const NAV_ITEMS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: "/", icon: Home },
  { label: "Projects", href: "/projects", icon: Folder },
  { label: "Finances", href: "/finance", icon: Wallet },
  { label: "Tasks & To-Do", href: "/todos", icon: CheckSquare },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

function LogoMark() {
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden="true">
      <g transform="translate(9.5 3.5) skewX(-10)">
        <rect x="0" y="0" width="4.4" height="21" rx="1.2" fill="#ff5a2e" />
        <rect x="0" y="0" width="14" height="4.6" rx="1.2" fill="#ff7a52" />
        <rect x="0" y="7.6" width="10.2" height="4.6" rx="1.2" fill="#ff5a2e" />
      </g>
    </svg>
  );
}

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

export function Sidebar({ isCollapsed, onToggle, activeRoute }: SidebarProps) {
  const profileName = useUIStore((state) => state.profileName);
  const profilePlan = useUIStore((state) => state.profilePlan);

  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-border-default bg-bg-surface transition-[width] duration-200 ${
        isCollapsed ? "w-[72px]" : "w-[280px]"
      }`}
    >
      <div
        className={`flex h-[72px] shrink-0 items-center ${
          isCollapsed ? "justify-center gap-1 px-2" : "justify-between px-5"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <LogoMark />
          {!isCollapsed && (
            <span className="text-xl font-bold tracking-tight text-fg-primary">FlowSpace</span>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!isCollapsed}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-secondary transition-colors hover:bg-bg-elevated hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          {isCollapsed ? (
            <ChevronRight size={18} aria-hidden="true" />
          ) : (
            <ChevronLeft size={18} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        className={`flex-1 space-y-1 overflow-y-auto ${isCollapsed ? "px-2 py-4" : "px-4 py-5"}`}
        aria-label="Main navigation"
      >
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive = activeRoute === href;
          return (
            <Link
              key={href}
              to={href}
              title={isCollapsed ? label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors ${
                isCollapsed ? "justify-center px-0" : "gap-3 px-3.5"
              } ${
                isActive
                  ? "bg-bg-elevated text-fg-primary"
                  : "text-fg-secondary hover:bg-bg-elevated/60 hover:text-fg-primary"
              }`}
            >
              <Icon
                size={19}
                aria-hidden="true"
                className={`shrink-0 ${isActive ? "text-accent-primary" : ""}`}
              />
              <span className={isCollapsed ? "sr-only" : undefined}>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="shrink-0 p-3">
        <div
          className={`flex items-center rounded-xl border border-border-default bg-bg-primary/60 ${
            isCollapsed ? "justify-center p-2" : "gap-3 p-3"
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-hover to-accent-primary text-xs font-bold text-white">
            {initialsOf(profileName)}
          </div>
          {!isCollapsed && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-fg-primary">{profileName}</p>
                <p className="truncate text-[11px] text-fg-secondary">{profilePlan}</p>
              </div>
              <Link
                to="/settings"
                aria-label="Open settings"
                className="shrink-0 rounded p-1 text-fg-secondary hover:bg-bg-elevated hover:text-fg-primary"
              >
                <ChevronsUpDown size={15} aria-hidden="true" />
              </Link>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
