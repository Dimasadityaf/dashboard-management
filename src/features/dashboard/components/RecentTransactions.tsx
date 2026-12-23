import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { RecentTransaction } from "@/features/dashboard/dashboardMetrics";
import { textLinkClass } from "@/shared/components/uiStyles";

export function RecentTransactions({ transactions }: { transactions: RecentTransaction[] }) {
  return (
    <section
      aria-labelledby="transactions-heading"
      className="flex min-w-0 flex-col justify-between rounded-3xl bg-bg-surface px-5 pb-4 pt-5"
    >
      <h2 id="transactions-heading" className="text-lg font-semibold leading-[25px]">
        Transaksi terakhir
      </h2>
      {transactions.length === 0 ? (
        <p className="text-sm text-fg-secondary">Belum ada transaksi.</p>
      ) : (
        <ul className="space-y-1">
          {transactions.map((transaction) => (
            <li
              key={transaction.id}
              className="flex h-8 items-center justify-between gap-3 text-sm"
            >
              <span className="truncate" title={transaction.label}>
                {transaction.label}
              </span>
              <span className="shrink-0 font-semibold">{transaction.amount}</span>
            </li>
          ))}
        </ul>
      )}
      <Link to="/finance" className={`${textLinkClass} self-start`}>
        Semua transaksi
        <ChevronRight size={24} aria-hidden="true" />
      </Link>
    </section>
  );
}
