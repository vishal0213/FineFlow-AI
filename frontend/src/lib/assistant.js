import { formatINR } from "./format";
import { BUDGETS, spentByCategory } from "../data/finance";

export const QUICK_PROMPTS = [
  "Summarize this month",
  "Where did I overspend?",
  "How can I save more?",
  "Suggest a budget",
];

const FLEXIBLE = ["Shopping", "Food", "Groceries", "Transport", "Entertainment"];

export function assistantReply(prompt, { income, expenses, savings, balance, transactions }) {
  const q = prompt.toLowerCase();
  const rate = income > 0 ? Math.round((savings / income) * 100) : 0;
  const spent = spentByCategory(transactions);
  const ranked = Object.entries(spent).sort((a, b) => b[1] - a[1]);
  const top = ranked[0];
  const flexible = ranked.find(([name]) => FLEXIBLE.includes(name));

  if (q.includes("summar")) {
    return `This month you brought in ${formatINR(income)}, spent ${formatINR(expenses)}, and kept ${formatINR(savings)}. Your combined balance is ${formatINR(balance)}.`;
  }

  if (q.includes("overspend") || q.includes("spend")) {
    if (!top) return "No expenses yet this month. A clean slate is a good moment to set category caps.";
    const flexLine = flexible
      ? ` Day-to-day, ${flexible[0].toLowerCase()} is the largest flexible cost at ${formatINR(flexible[1])}.`
      : "";
    const tight = tightestBudget(transactions);
    const tightLine = tight
      ? ` ${tight.label} is the closest budget, at ${Math.round(tight.pct * 100)}% of its cap.`
      : "";
    return `${top[0]} is the biggest outflow at ${formatINR(top[1])}.${flexLine}${tightLine}`;
  }

  if (q.includes("save")) {
    return `You have saved ${formatINR(savings)}, about ${rate}% of income. Move 10% of the next payday into a separate goal before food and shopping land.`;
  }

  if (q.includes("budget")) {
    return "Keep housing and bills as fixed costs. Cap food near ₹6,000 and shopping near ₹8,000 — those are the categories that move first when the month gets loose.";
  }

  return `You have saved ${formatINR(savings)} of ${formatINR(income)} income, with ${formatINR(balance)} across your accounts. Ask about a summary, overspending, saving, or a budget.`;
}

function tightestBudget(transactions) {
  const spent = spentByCategory(transactions);
  return BUDGETS.map((budget) => {
    const used = spent[budget.category] || 0;
    return { ...budget, pct: budget.limit ? used / budget.limit : 0 };
  }).sort((a, b) => b.pct - a.pct)[0];
}
