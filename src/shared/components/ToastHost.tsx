import { X } from "lucide-react";
import { useUIStore } from "@/features/dashboard/store/uiStore";

export function ToastHost() {
  const toast = useUIStore((state) => state.toast);
  const dismissToast = useUIStore((state) => state.dismissToast);

  if (!toast) return null;

  const isError = toast.tone === "error";

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50">
      <div
        role={isError ? "alert" : "status"}
        className={`pointer-events-auto flex items-center gap-3 rounded-lg border px-4 py-2.5 text-xs font-medium shadow-xl ${
          isError
            ? "border-status-danger/40 bg-bg-elevated text-status-danger"
            : "border-border-default bg-bg-elevated text-fg-primary"
        }`}
      >
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded p-0.5 text-fg-secondary hover:bg-bg-surface hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
