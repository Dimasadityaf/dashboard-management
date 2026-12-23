export function formatRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const sign = amount < 0 ? "-" : "";
  return `Rp ${sign}${formatted}`;
}

const compactNumber = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** "4,7 jt", "50 jt", "750 rb" */
export function formatCompact(amount: number): string {
  return compactNumber.format(amount).replace(/\s/g, " ");
}
