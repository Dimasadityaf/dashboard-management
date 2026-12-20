import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UIState {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  profileName: string;
  profilePlan: string;
  setProfile: (name: string, plan: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
      setSidebarCollapsed: (collapsed: boolean) => set({ isCollapsed: collapsed }),
      profileName: "Alex Rivera",
      profilePlan: "Pro Member",
      setProfile: (name: string, plan: string) => set({ profileName: name, profilePlan: plan }),
    }),
    {
      name: "flowspace-ui",
      partialize: (state) => ({
        isCollapsed: state.isCollapsed,
        profileName: state.profileName,
        profilePlan: state.profilePlan,
      }),
    },
  ),
);
