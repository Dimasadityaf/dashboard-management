export function formatRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const sign = amount < 0 ? "-" : "";
  return `Rp ${sign}${formatted}`;
}
