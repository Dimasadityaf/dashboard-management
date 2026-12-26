import { format, isValid, parseISO } from "date-fns";
import { id } from "date-fns/locale";

function toDate(date: string | Date): Date {
  return typeof date === "string" ? parseISO(date) : date;
}

/** Nama bulan tiga huruf. date-fns memakai "Agt", sedangkan aplikasi memakai "Agu". */
function monthShort(date: Date): string {
  return format(date, "MMM", { locale: id }).replace("Agt", "Agu");
}

/** Batas `max` kolom tanggal; tanpa ini browser menerima tahun sampai enam angka. */
export const MAX_DATE = "9999-12-31";

/** "18 Des 2026"; teks asli dikembalikan bila bukan tanggal yang sah. */
export function formatDate(date: string | Date): string {
  const value = toDate(date);
  return isValid(value)
    ? `${value.getDate()} ${monthShort(value)} ${value.getFullYear()}`
    : String(date);
}

/** "18 Des" */
export function formatDayMonth(date: string | Date): string {
  const value = toDate(date);
  return isValid(value) ? `${value.getDate()} ${monthShort(value)}` : String(date);
}

/** "Rabu, 23 Desember 2026" */
export function formatLongDate(date: Date): string {
  return format(date, "EEEE, d MMMM yyyy", { locale: id });
}

/** "Desember" */
export function formatMonthName(date: Date): string {
  return format(date, "MMMM", { locale: id });
}

/** "2026-08" menjadi "Agu" */
export function getMonthShort(month: string): string {
  const [year, monthNum] = month.split("-").map(Number);
  const date = new Date(year, monthNum - 1, 1);
  return isValid(date) ? monthShort(date) : month;
}

/** "2026-08" menjadi "Agu 26" */
export function getMonthLabel(month: string): string {
  return `${getMonthShort(month)} ${month.slice(2, 4)}`;
}

/** Sapaan mengikuti jam: pagi, siang, sore, malam. */
export function getGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}
