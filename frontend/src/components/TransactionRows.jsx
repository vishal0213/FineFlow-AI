import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react";
import { accountName } from "../data/finance";
import { formatDate, formatINR } from "../lib/format";

export default function TransactionRows({ transactions, accounts, onDelete }) {
  return (
    <ul className="divide-y divide-slate-100">
      {transactions.map((tx) => {
        const income = tx.type === "income";
        const Icon = income ? ArrowDownLeft : ArrowUpRight;
        return (
          <li key={tx.id} className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                  income ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-500"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{tx.name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {tx.category} · {accountName(accounts, tx.accountId)} · {formatDate(tx.date)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <p className={`text-sm font-semibold ${income ? "text-emerald-700" : "text-slate-900"}`}>
                {income ? "+" : "−"}
                {formatINR(tx.amount)}
              </p>
              {onDelete && (
                <button
                  type="button"
                  aria-label={`Delete ${tx.name}`}
                  onClick={() => onDelete(tx)}
                  className="w-8 h-8 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
