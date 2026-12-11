import { Lightbulb, PiggyBank, ShoppingBag, Wallet } from "lucide-react";
import { BUDGETS, spentByCategory } from "../../data/finance";
import { formatINR } from "../../lib/format";

export default function InsightsView({ transactions, income, expenses, savings, searchQuery }) {
  const spent = spentByCategory(transactions);
  const ranked = Object.entries(spent).sort((a, b) => b[1] - a[1]);
  const top = ranked[0];
  const rate = income > 0 ? Math.round((savings / income) * 100) : 0;
  const tight = BUDGETS.map((budget) => ({
    ...budget,
    used: spent[budget.category] || 0,
  }))
    .map((budget) => ({ ...budget, pct: budget.limit ? budget.used / budget.limit : 0 }))
    .sort((a, b) => b.pct - a.pct)[0];

  const cards = [
    {
      id: "rate",
      icon: PiggyBank,
      tint: "bg-emerald-50 text-emerald-700",
      title: "Savings rate",
      tag: "This month",
      body: `You kept ${formatINR(savings)} of ${formatINR(income)} income, a ${rate}% savings rate. Expenses are ${formatINR(expenses)}.`,
    },
    {
      id: "top",
      icon: Wallet,
      tint: "bg-indigo-50 text-indigo-700",
      title: top ? `${top[0]} leads spending` : "No spending yet",
      tag: "Outflow",
      body: top
        ? `${top[0]} is ${formatINR(top[1])} so far. Rent-sized costs are expected; watch the flexible categories underneath them.`
        : "Add an expense and this card will name the largest category.",
    },
    {
      id: "tight",
      icon: ShoppingBag,
      tint: "bg-amber-50 text-amber-700",
      title: tight ? `${tight.label} is closest to its cap` : "Budgets",
      tag: "Budget",
      body: tight
        ? `${formatINR(tight.used)} of ${formatINR(tight.limit)} is used (${Math.round(tight.pct * 100)}%). Leave a little room before the last week of the month.`
        : "Set a budget to see which category is running hot.",
    },
    {
      id: "payday",
      icon: Lightbulb,
      tint: "bg-purple-50 text-purple-700",
      title: "Pay yourself first",
      tag: "Tip",
      body: "On the next salary credit, move 10% to the emergency fund before food delivery and shopping show up.",
    },
    {
      id: "pause",
      icon: Lightbulb,
      tint: "bg-purple-50 text-purple-700",
      title: "A day before shopping",
      tag: "Tip",
      body: "Weekend shopping is already near its ₹8,000 cap. Waiting a day on non-essentials usually drops one of those purchases.",
    },
    {
      id: "subs",
      icon: Lightbulb,
      tint: "bg-purple-50 text-purple-700",
      title: "Check Netflix",
      tag: "Tip",
      body: "Netflix is a small ₹649 line, but subscriptions are easy to forget. Keep the ones you opened this month, cancel the rest.",
    },
  ];

  const query = searchQuery.trim().toLowerCase();
  const visible = query
    ? cards.filter((card) => `${card.title} ${card.body} ${card.tag}`.toLowerCase().includes(query))
    : cards;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Insights & Tips</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">A short read on this month’s cashflow.</p>
      </div>

      {visible.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.id} className="rounded-3xl bg-white/85 border border-white p-5 shadow-2xs">
                <div className="flex items-center justify-between gap-3">
                  <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${card.tint}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">{card.tag}</span>
                </div>
                <h2 className="text-sm font-semibold text-slate-900 mt-4">{card.title}</h2>
                <p className="text-xs leading-relaxed text-slate-500 mt-1.5">{card.body}</p>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-500 py-10 text-center rounded-3xl bg-white/85 border border-white">
          No insights match “{searchQuery.trim()}”.
        </p>
      )}
    </div>
  );
}
