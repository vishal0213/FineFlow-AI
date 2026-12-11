import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../data/finance";
import { parseAmount } from "../lib/format";

export default function TransactionModal({ type: initialType, accounts, onClose, onSave }) {
  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState(initialType === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  const [accountId, setAccountId] = useState(accounts[0]?.id || "");
  const [date, setDate] = useState("2026-12-11");
  const [error, setError] = useState("");

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  useEffect(() => {
    function onKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function switchType(next) {
    setType(next);
    setCategory(next === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const parsed = parseAmount(amount);
    const label = name.trim();
    if (parsed == null) {
      setError("Enter an amount between ₹1 and ₹1,00,00,000.");
      return;
    }
    if (!label) {
      setError("Add a short description.");
      return;
    }
    if (!accountId) {
      setError("Choose an account.");
      return;
    }
    onSave({
      name: label.slice(0, 60),
      category,
      type,
      amount: parsed,
      date,
      accountId,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/30 backdrop-blur-[2px]"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-modal-title"
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-white shadow-xl p-5 sm:p-6"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="transaction-modal-title" className="text-lg font-bold tracking-tight text-slate-900">
              {type === "income" ? "Add Income" : "Add Expense"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">This updates your monthly totals right away.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 inline-flex rounded-full bg-slate-100 p-1">
          {[
            ["income", "Income"],
            ["expense", "Expense"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => switchType(id)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
                type === id ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block">
            <span className="text-[11px] font-medium text-slate-500">Amount</span>
            <input
              autoFocus
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-medium text-slate-500">Description</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={type === "income" ? "Salary, refund, payout…" : "Rent, groceries, ride…"}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50/60 px-3 py-2.5 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-medium text-slate-500">Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium text-slate-500">Account</span>
              <select
                value={accountId}
                onChange={(event) => setAccountId(event.target.value)}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] font-medium text-slate-500">Date</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
            />
          </label>

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
            >
              Save {type === "income" ? "income" : "expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
