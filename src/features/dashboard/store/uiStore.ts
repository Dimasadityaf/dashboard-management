import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ToastTone = "success" | "error";

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: ToastTone;
  action?: ToastAction;
}

interface UIState {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  profileName: string;
  profilePlan: string;
  setProfile: (name: string, plan: string) => void;
  lastBackupAt: string | null;
  setLastBackupAt: (date: string) => void;
  toast: ToastMessage | null;
  showToast: (message: string, tone?: ToastTone, action?: ToastAction) => void;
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
      lastBackupAt: null,
      setLastBackupAt: (date: string) => set({ lastBackupAt: date }),
      toast: null,
      showToast: (message, tone = "success", action) => {
        const id = Date.now();
        set({ toast: { id, message, tone, action } });
        clearTimeout(toastTimer);
        // Toast dengan tombol tampil lebih lama supaya sempat ditekan.
        toastTimer = setTimeout(
          () => {
            set((state) => (state.toast?.id === id ? { toast: null } : {}));
          },
          action ? 7000 : 3000,
        );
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
        lastBackupAt: state.lastBackupAt,
      }),
    },
  ),
);
