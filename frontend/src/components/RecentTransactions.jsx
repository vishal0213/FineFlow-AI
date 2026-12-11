import { matchesQuery, sortTransactions } from "../data/finance";
import TransactionRows from "./TransactionRows";

export default function RecentTransactions({ transactions, accounts, searchQuery, onViewAll }) {
  const matched = sortTransactions(transactions).filter((tx) => matchesQuery(tx, accounts, searchQuery));
  const visible = matched.slice(0, 5);
  const query = searchQuery.trim();

  return (
    <section className="rounded-3xl bg-white/85 backdrop-blur-sm border border-white p-4 sm:p-5 shadow-2xs min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Recent Transactions</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {query ? `${matched.length} matching “${query}”` : "December 2026"}
          </p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="text-[11px] font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
        >
          View all
        </button>
      </div>

      <div className="mt-1">
        {visible.length ? (
          <TransactionRows transactions={visible} accounts={accounts} />
        ) : (
          <p className="text-xs text-slate-500 py-8 text-center">
            {query ? `No transactions match “${query}”.` : "No transactions yet."}
          </p>
        )}
      </div>
    </section>
  );
}
