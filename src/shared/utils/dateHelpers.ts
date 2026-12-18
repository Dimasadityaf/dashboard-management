import { format } from "date-fns";
import { id } from "date-fns/locale";

export function formatDate(date: string | Date): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return format(value, "d MMM yyyy", { locale: id });
}

export function getMonthLabel(month: string): string {
  const [year, monthNum] = month.split("-").map(Number);
  return format(new Date(year, monthNum - 1), "MMM yy", { locale: id });
}
