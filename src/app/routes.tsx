import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Sidebar } from "@/features/dashboard/components/Sidebar";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import { ToastHost } from "@/shared/components/ToastHost";

const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage"));
const ProjectsPage = lazy(() => import("@/features/projects/ProjectsPage"));
const FinancePage = lazy(() => import("@/features/finance/FinancePage"));
const TasksPage = lazy(() => import("@/features/tasks/TasksPage"));
const AnalyticsPage = lazy(() => import("@/features/analytics/AnalyticsPage"));
const SettingsPage = lazy(() => import("@/features/settings/SettingsPage"));

export function AppRoutes() {
  const { isCollapsed, toggleSidebar } = useUIStore();
  const { pathname } = useLocation();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg-primary">
      <Sidebar isCollapsed={isCollapsed} onToggle={toggleSidebar} activeRoute={pathname} />
      <main className="flex-1 overflow-y-auto">
        <Suspense
          fallback={
            <div className="flex h-full items-center justify-center text-fg-secondary">
              Loading...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/finance" element={<FinancePage />} />
            <Route path="/todos" element={<TasksPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Suspense>
      </main>
      <ToastHost />
    </div>
  );
}
