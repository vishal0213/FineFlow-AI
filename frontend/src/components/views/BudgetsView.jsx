import { useState } from "react";
import { BUDGETS, GOALS, spentByCategory } from "../../data/finance";
import { formatINR } from "../../lib/format";

export default function BudgetsView({ transactions, searchQuery, budgets = BUDGETS, onSaveBudget }) {
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");
  const [error, setError] = useState("");
  const spent = spentByCategory(transactions);
  const query = searchQuery.trim().toLowerCase();
  const visibleBudgets = budgets.filter((budget) => {
    if (!query) return true;
    return `${budget.label} ${budget.category}`.toLowerCase().includes(query);
  });
  const goals = GOALS.filter((goal) => {
    if (!query) return true;
    return `${goal.name} ${goal.hint}`.toLowerCase().includes(query);
  });

  function submitBudget(event) {
    event.preventDefault();
    const parsedLimit = Number(limit);
    const label = category.trim();
    if (!label || !Number.isFinite(parsedLimit) || parsedLimit <= 0) {
      setError("Enter a category and a monthly limit greater than zero.");
      return;
    }
    onSaveBudget({ category: label, label, limit: parsedLimit });
    setCategory("");
    setLimit("");
    setError("");
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Budgets & Goals</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">Category caps follow new expenses. Goals stay on their own track.</p>
      </div>

      <section className="rounded-3xl bg-white/85 border border-white p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">Monthly budgets</h2>
          <form onSubmit={submitBudget} className="flex flex-wrap gap-2">
            <input
              aria-label="Budget category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="Category"
              maxLength={80}
              className="w-32 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-purple-300"
            />
            <input
              aria-label="Monthly budget limit"
              type="number"
              min="0.01"
              step="0.01"
              value={limit}
              onChange={(event) => setLimit(event.target.value)}
              placeholder="Monthly cap"
              className="w-32 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-purple-300"
            />
            <button type="submit" className="rounded-full bg-slate-900 px-4 py-2 text-xs font-medium text-white cursor-pointer">
              Save budget
            </button>
          </form>
        </div>
        {error && <p role="alert" className="text-xs text-rose-600 mt-2">{error}</p>}
        {visibleBudgets.length ? (
          <ul className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {visibleBudgets.map((budget) => {
              const budgetCategory = budget.category;
              const budgetLimit = Number(budget.limit);
              const used = spent[budgetCategory] || 0;
              const pct = budgetLimit > 0 ? (used / budgetLimit) * 100 : 0;
              const over = used > budgetLimit;
              const bar = over ? "bg-rose-400" : pct >= 80 ? "bg-amber-400" : "bg-emerald-400";
              return (
                <li key={budget.id || budgetCategory} className="rounded-2xl bg-slate-50/70 border border-white px-4 py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium text-slate-900">{budget.label || budgetCategory}</p>
                    <p className="text-xs text-slate-500">
                      {formatINR(used)} <span className="text-slate-400">/ {formatINR(budgetLimit)}</span>
                    </p>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-white overflow-hidden">
                    <div className={`h-full rounded-full ${bar}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                  <p className={`text-[11px] mt-1.5 ${over ? "text-rose-600" : "text-slate-500"}`}>
                    {over ? `${formatINR(used - budgetLimit)} over` : `${formatINR(budgetLimit - used)} left`}
                  </p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-slate-500 py-8 text-center">
            {query ? `No budgets match “${searchQuery.trim()}”.` : "No budgets yet. Add a category and monthly cap above."}
          </p>
        )}
      </section>

      <section className="rounded-3xl bg-white/85 border border-white p-4 sm:p-5 shadow-2xs">
        <h2 className="text-sm font-semibold text-slate-900">Goals</h2>
        {goals.length ? (
          <ul className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4">
            {goals.map((goal) => {
              const pct = goal.target > 0 ? (goal.saved / goal.target) * 100 : 0;
              return (
                <li key={goal.id} className="rounded-2xl bg-gradient-to-br from-indigo-50/80 to-white border border-white px-4 py-4">
                  <p className="text-sm font-medium text-slate-900">{goal.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{goal.hint}</p>
                  <p className="text-lg font-bold text-slate-900 mt-3">{formatINR(goal.saved)}</p>
                  <p className="text-[11px] text-slate-500">of {formatINR(goal.target)}</p>
                  <div className="mt-2 h-2 rounded-full bg-white overflow-hidden">
                    <div className="h-full rounded-full bg-indigo-300" style={{ width: `${Math.min(pct, 100)}%` }} />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">{Math.round(pct)}% funded</p>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-slate-500 py-8 text-center">No goals match “{searchQuery.trim()}”.</p>
        )}
      </section>
    </div>
  );
}
