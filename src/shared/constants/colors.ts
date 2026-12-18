export const PROJECT_COLORS = [
  "#FF6B35", // accent-primary
  "#58A6FF", // status-info
  "#3FB950", // status-success
  "#F85149", // status-danger
  "#FF8A5B", // accent-hover
  "#8B5CF6", // violet
  "#EC4899", // pink
  "#06B6D4", // cyan
  "#F59E0B", // amber
  "#10B981", // emerald
] as const;

export type ProjectColor = (typeof PROJECT_COLORS)[number];

export const CHART_COLORS = {
  income: "#58A6FF", // status-info
  expense: "#F85149", // status-danger
  primary: "#FF6B35", // accent-primary
  success: "#3FB950", // status-success
  warning: "#F59E0B", // amber
  info: "#06B6D4", // cyan
} as const;

export const STATUS_COLORS = {
  aktif: "#58A6FF",
  selesai: "#3FB950",
  dihentikan: "#F85149",
} as const;
