import {
  ChartColumn,
  ChevronLeft,
  ChevronRight,
  Folder,
  House,
  type LucideIcon,
  Settings,
  SquareCheck,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDashboardStore } from "@/features/dashboard/store/dashboardStore";
import { focusRingClass } from "@/shared/components/uiStyles";

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  activeRoute: string;
}

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/", icon: House },
  { label: "Proyek", href: "/projects", icon: Folder },
  { label: "Keuangan", href: "/finance", icon: Wallet },
  { label: "Tugas", href: "/todos", icon: SquareCheck },
  { label: "Analitik", href: "/analytics", icon: ChartColumn },
];

const SETTINGS_ITEM: NavItem = { label: "Pengaturan", href: "/settings", icon: Settings };

const PROJECT_DOTS = ["bg-accent-primary", "bg-border-strong", "bg-fg-secondary"];
const PROJECT_LIMIT = 5;

function LogoMark() {
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0 fill-accent-primary" aria-hidden="true">
      <g
        transform="translate(9.5 3.5) skewX(-10)"
        className="stroke-accent-primary"
        strokeWidth="1"
        strokeLinejoin="round"
      >
        <rect x="0" y="0" width="4.4" height="21" />
        <rect x="0" y="0" width="14" height="4.6" />
        <rect x="0" y="7.6" width="10.2" height="4.6" />
      </g>
    </svg>
  );
}

function NavLink({
  item: { label, href, icon: Icon },
  isActive,
  isCollapsed,
}: {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
}) {
  return (
    <Link
      to={href}
      title={isCollapsed ? label : undefined}
      aria-current={isActive ? "page" : undefined}
      className={`flex h-10 shrink-0 items-center rounded-2xl text-sm transition-colors ${focusRingClass} ${
        isCollapsed ? "justify-center" : "gap-3 px-3"
      } ${isActive ? "bg-accent-primary font-semibold text-white" : "hover:bg-bg-elevated"}`}
    >
      <Icon size={24} aria-hidden="true" className="shrink-0" />
      <span className={isCollapsed ? "sr-only" : undefined}>{label}</span>
    </Link>
  );
}

export function Sidebar({ isCollapsed, onToggle, activeRoute }: SidebarProps) {
  const projects = useDashboardStore((state) => state.projectsSummary);
  const activeProjects = projects.filter((project) => project.status === "aktif");

  return (
    <aside
      className={`group relative z-20 my-4 ml-4 flex shrink-0 flex-col rounded-card bg-bg-surface pb-4 pt-7 transition-[width] duration-200 ${
        isCollapsed ? "w-[72px]" : "w-[200px]"
      }`}
    >
      <div className={`flex h-7 items-center gap-2 ${isCollapsed ? "justify-center" : "pl-6"}`}>
        <LogoMark />
        {!isCollapsed && <span className="text-[19px] font-bold">FlowSpace</span>}
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={isCollapsed ? "Lebarkan sidebar" : "Ciutkan sidebar"}
        aria-expanded={!isCollapsed}
        className={`absolute -right-3 top-[30px] flex h-6 w-6 items-center justify-center rounded-full border border-border-default bg-bg-surface transition-opacity hover:bg-bg-elevated focus-visible:opacity-100 group-hover:opacity-100 ${focusRingClass} ${
          isCollapsed ? "" : "opacity-0"
        }`}
      >
        {isCollapsed ? (
          <ChevronRight size={14} aria-hidden="true" />
        ) : (
          <ChevronLeft size={14} aria-hidden="true" />
        )}
      </button>

      <nav
        className="mt-9 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-4"
        aria-label="Navigasi utama"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            isActive={activeRoute === item.href}
            isCollapsed={isCollapsed}
          />
        ))}

        {!isCollapsed && activeProjects.length > 0 && (
          <div className="mb-4 mt-10 px-3">
            <p className="text-[13px] leading-[18px] text-fg-secondary">Proyek aktif</p>
            <ul className="mt-4 space-y-4">
              {activeProjects.slice(0, PROJECT_LIMIT).map((project, index) => (
                <li key={project.id}>
                  <Link
                    to="/projects"
                    title={project.name}
                    className={`flex items-center gap-3 rounded-lg text-sm underline-offset-4 hover:underline ${focusRingClass}`}
                  >
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${PROJECT_DOTS[index % PROJECT_DOTS.length]}`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{project.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-auto">
          <NavLink
            item={SETTINGS_ITEM}
            isActive={activeRoute === SETTINGS_ITEM.href}
            isCollapsed={isCollapsed}
          />
        </div>
      </nav>
    </aside>
  );
}
