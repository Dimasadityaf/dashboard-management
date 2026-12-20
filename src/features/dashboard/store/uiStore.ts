import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ToastTone = "success" | "error";

export interface ToastMessage {
  id: number;
  message: string;
  tone: ToastTone;
}

interface UIState {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  profileName: string;
  profilePlan: string;
  setProfile: (name: string, plan: string) => void;
  toast: ToastMessage | null;
  showToast: (message: string, tone?: ToastTone) => void;
  dismissToast: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      isCollapsed: false,
      toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
      setSidebarCollapsed: (collapsed: boolean) => set({ isCollapsed: collapsed }),
      profileName: "Alex Rivera",
      profilePlan: "Pro Member",
      setProfile: (name: string, plan: string) => set({ profileName: name, profilePlan: plan }),
      toast: null,
      showToast: (message, tone = "success") => {
        const id = Date.now();
        set({ toast: { id, message, tone } });
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          set((state) => (state.toast?.id === id ? { toast: null } : {}));
        }, 3000);
      },
      dismissToast: () => {
        clearTimeout(toastTimer);
        set({ toast: null });
      },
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
