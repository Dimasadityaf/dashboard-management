import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Sidebar } from "@/features/dashboard/components/Sidebar";
import { useUIStore } from "@/features/dashboard/store/uiStore";
import { PlaceholderPage } from "@/shared/components/PlaceholderPage";

const DashboardPage = lazy(() => import("@/features/dashboard/DashboardPage"));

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
              Memuat...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<PlaceholderPage title="Proyek" />} />
            <Route path="/finance" element={<PlaceholderPage title="Keuangan" />} />
            <Route path="/todos" element={<PlaceholderPage title="To-Do" />} />
            <Route path="/settings" element={<PlaceholderPage title="Pengaturan" />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
