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
        className={`pointer-events-auto flex items-center gap-3 rounded-full py-2 pl-5 pr-2 text-[13px] font-medium text-white shadow-xl ${
          isError ? "bg-status-danger" : "bg-accent-primary"
        }`}
      >
        <span>{toast.message}</span>
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.run();
              dismissToast();
            }}
            className="rounded-full px-2 py-1 font-semibold underline underline-offset-4 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {toast.action.label}
          </button>
        )}
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Tutup pesan"
          className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
