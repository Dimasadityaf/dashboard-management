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
  "project-aktif": "bg-status-info/10 text-status-info",
  "project-selesai": "bg-status-success/10 text-status-success",
  "project-dihentikan": "bg-status-danger/10 text-status-danger",
  income: "bg-status-info/10 text-status-info",
  expense: "bg-status-danger/10 text-status-danger",
  "priority-tinggi": "bg-status-danger/10 text-status-danger",
  "priority-sedang": "bg-status-warning/10 text-status-warning",
  "priority-rendah": "bg-status-success/10 text-status-success",
  default: "bg-bg-elevated text-fg-secondary",
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: "px-2.5 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
};

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = "default", size = "md", className = "", ...props }, ref) => (
    <span
      ref={ref}
      className={`inline-flex items-center font-medium rounded-full ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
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
