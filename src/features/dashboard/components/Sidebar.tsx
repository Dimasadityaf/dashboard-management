import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Folder,
  Home,
  type LucideIcon,
  Settings,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  activeRoute: string;
}

const NAV_ITEMS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: "/", icon: Home },
  { label: "Proyek", href: "/projects", icon: Folder },
  { label: "Keuangan", href: "/finance", icon: Wallet },
  { label: "To-Do", href: "/todos", icon: CheckSquare },
  { label: "Pengaturan", href: "/settings", icon: Settings },
];

export function Sidebar({ isCollapsed, onToggle, activeRoute }: SidebarProps) {
  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-r border-border-default bg-bg-surface transition-[width] duration-200 ${
        isCollapsed ? "w-[72px]" : "w-[280px]"
      }`}
    >
      <div
        className={`flex h-16 shrink-0 items-center border-b border-border-default px-4 ${
          isCollapsed ? "justify-center" : "justify-between"
        }`}
      >
        {!isCollapsed && <span className="text-lg font-bold text-fg-primary">FlowSpace</span>}
        <button
          type="button"
          onClick={onToggle}
          aria-label={isCollapsed ? "Buka sidebar" : "Tutup sidebar"}
          aria-expanded={!isCollapsed}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-secondary transition-colors hover:bg-bg-elevated hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary active:bg-bg-elevated/70"
        >
          {isCollapsed ? (
            <ChevronRight size={18} aria-hidden="true" />
          ) : (
            <ChevronLeft size={18} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Navigasi utama">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive = activeRoute === href;
          return (
            <Link
              key={href}
              to={href}
              title={isCollapsed ? label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors ${
                isCollapsed ? "justify-center px-0" : "gap-3 px-3"
              } ${
                isActive
                  ? "bg-accent-primary/15 text-accent-primary"
                  : "text-fg-secondary hover:bg-bg-elevated hover:text-fg-primary"
              }`}
            >
              <Icon size={20} aria-hidden="true" className="shrink-0" />
              <span className={isCollapsed ? "sr-only" : undefined}>{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
