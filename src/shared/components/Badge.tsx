import { forwardRef, type HTMLAttributes } from "react";

export type BadgeVariant =
  | "project-aktif"
  | "project-selesai"
  | "project-dihentikan"
  | "income"
  | "expense"
  | "priority-tinggi"
  | "priority-sedang"
  | "priority-rendah"
  | "default";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

const variantStyles: Record<BadgeVariant, string> = {
  "project-aktif": "bg-status-info/15 text-status-info border border-status-info/30",
  "project-selesai": "bg-status-success/15 text-status-success border border-status-success/30",
  "project-dihentikan": "bg-status-danger/15 text-status-danger border border-status-danger/30",
  income: "bg-status-info/15 text-status-info border border-status-info/30",
  expense: "bg-status-danger/15 text-status-danger border border-status-danger/30",
  "priority-tinggi": "bg-status-danger/15 text-status-danger border border-status-danger/30",
  "priority-sedang": "bg-status-warning/15 text-status-warning border border-status-warning/30",
  "priority-rendah": "bg-status-success/15 text-status-success border border-status-success/30",
  default: "bg-bg-elevated text-fg-secondary border border-border-default",
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = "default", size = "md", className = "", ...props }, ref) => (
    <span
      ref={ref}
      className={`inline-flex items-center font-medium rounded-full border ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  ),
);

Badge.displayName = "Badge";

export function getProjectStatusBadge(status: "aktif" | "selesai" | "dihentikan"): BadgeVariant {
  const map = {
    aktif: "project-aktif",
    selesai: "project-selesai",
    dihentikan: "project-dihentikan",
  } as const satisfies Record<"aktif" | "selesai" | "dihentikan", BadgeVariant>;
  return map[status];
}

export function getTransactionTypeBadge(type: "pemasukan" | "pengeluaran"): BadgeVariant {
  return type === "pemasukan" ? "income" : "expense";
}

export function getTaskPriorityBadge(priority: "tinggi" | "sedang" | "rendah"): BadgeVariant {
  const map = {
    tinggi: "priority-tinggi",
    sedang: "priority-sedang",
    rendah: "priority-rendah",
  } as const satisfies Record<"tinggi" | "sedang" | "rendah", BadgeVariant>;
  return map[priority];
}
