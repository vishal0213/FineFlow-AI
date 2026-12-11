import { useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { matchesQuery, sortTransactions } from "../../data/finance";
import { formatINR } from "../../lib/format";
import TransactionRows from "../TransactionRows";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "income", label: "Income" },
  { id: "expense", label: "Expense" },
];

export default function TransactionsView({ transactions, accounts, searchQuery, onAdd, onDelete }) {
  const [type, setType] = useState("all");

  const rows = useMemo(() => {
    return sortTransactions(transactions).filter((tx) => {
      if (type !== "all" && tx.type !== type) return false;
      return matchesQuery(tx, accounts, searchQuery);
    });
  }, [transactions, accounts, searchQuery, type]);

  const income = rows.filter((tx) => tx.type === "income").reduce((sum, tx) => sum + tx.amount, 0);
  const expenses = rows.filter((tx) => tx.type === "expense").reduce((sum, tx) => sum + tx.amount, 0);
  const query = searchQuery.trim();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Transactions</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {rows.length} shown
            {query ? ` for “${query}”` : " this month"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onAdd("income")}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2.5 rounded-full cursor-pointer"
          >
            Add Income
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onAdd("expense")}
            className="inline-flex items-center gap-2 bg-purple-100/90 hover:bg-purple-200/80 text-slate-900 text-xs font-medium px-4 py-2.5 rounded-full cursor-pointer"
          >
            Add Expense
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SummaryPill label="Income" value={formatINR(income)} tone="text-emerald-700" />
        <SummaryPill label="Expenses" value={formatINR(expenses)} tone="text-slate-900" />
        <SummaryPill label="Net" value={formatINR(income - expenses)} tone="text-slate-900" />
      </div>

      <section className="rounded-3xl bg-white/85 backdrop-blur-sm border border-white p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setType(filter.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                type === filter.id
                  ? "bg-purple-100/80 text-slate-900 font-semibold"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="mt-2">
          {rows.length ? (
            <TransactionRows transactions={rows} accounts={accounts} onDelete={onDelete} />
          ) : (
            <p className="text-xs text-slate-500 py-10 text-center">
              {query ? `Nothing matches “${query}”.` : "No transactions in this filter."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function SummaryPill({ label, value, tone }) {
  return (
    <div className="rounded-3xl bg-white/85 border border-white px-4 py-3 shadow-2xs">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className={`text-lg font-bold mt-1 ${tone}`}>{value}</p>
    </div>
  );
}
