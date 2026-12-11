export const SEED_ACCOUNTS = [
  { id: "hdfc", name: "HDFC Savings", kind: "Savings", mask: "•• 4291", balance: 84200 },
  { id: "icici", name: "ICICI Current", kind: "Current", mask: "•• 1184", balance: 28650 },
  { id: "cash", name: "Cash Wallet", kind: "Cash", mask: "On hand", balance: 12000 },
];

export const SEED_TRANSACTIONS = [
  { id: 1, name: "Monthly salary", category: "Salary", type: "income", amount: 65000, date: "2026-12-01", accountId: "hdfc" },
  { id: 2, name: "Apartment rent", category: "Housing", type: "expense", amount: 22000, date: "2026-12-02", accountId: "hdfc" },
  { id: 3, name: "Weekly groceries", category: "Groceries", type: "expense", amount: 8450, date: "2026-12-03", accountId: "hdfc" },
  { id: 4, name: "Swiggy order", category: "Food", type: "expense", amount: 1860, date: "2026-12-04", accountId: "hdfc" },
  { id: 5, name: "Freelance payout", category: "Freelance", type: "income", amount: 13420, date: "2026-12-05", accountId: "icici" },
  { id: 6, name: "Uber rides", category: "Transport", type: "expense", amount: 2340, date: "2026-12-06", accountId: "cash" },
  { id: 7, name: "Netflix", category: "Entertainment", type: "expense", amount: 649, date: "2026-12-07", accountId: "icici" },
  { id: 8, name: "Electricity bill", category: "Bills", type: "expense", amount: 3120, date: "2026-12-08", accountId: "hdfc" },
  { id: 9, name: "Weekend shopping", category: "Shopping", type: "expense", amount: 6890, date: "2026-12-09", accountId: "icici" },
  { id: 10, name: "Cafe coffee", category: "Food", type: "expense", amount: 1461, date: "2026-12-09", accountId: "cash" },
  { id: 11, name: "Gym membership", category: "Health", type: "expense", amount: 2100, date: "2026-12-10", accountId: "hdfc" },
  { id: 12, name: "Health insurance", category: "Bills", type: "expense", amount: 4000, date: "2026-12-10", accountId: "hdfc" },
];

export const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Refund", "Other"];
export const EXPENSE_CATEGORIES = [
  "Housing",
  "Groceries",
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Other",
];

export const BUDGETS = [
  { id: "housing", label: "Housing", category: "Housing", limit: 25000 },
  { id: "groceries", label: "Groceries", category: "Groceries", limit: 12000 },
  { id: "food", label: "Food & dining", category: "Food", limit: 6000 },
  { id: "transport", label: "Transport", category: "Transport", limit: 4000 },
  { id: "shopping", label: "Shopping", category: "Shopping", limit: 8000 },
  { id: "bills", label: "Bills & utilities", category: "Bills", limit: 10000 },
  { id: "entertainment", label: "Entertainment", category: "Entertainment", limit: 2000 },
  { id: "health", label: "Health", category: "Health", limit: 8000 },
];

export const GOALS = [
  { id: "emergency", name: "Emergency fund", saved: 80000, target: 150000, hint: "Six months of essentials" },
  { id: "trip", name: "Japan trip", saved: 45000, target: 120000, hint: "Target October 2027" },
  { id: "laptop", name: "New laptop", saved: 28000, target: 90000, hint: "Work setup upgrade" },
];

export function accountName(accounts, id) {
  return accounts.find((account) => account.id === id)?.name || "Account";
}

export function sortTransactions(transactions) {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.id - a.id;
  });
}

export function matchesQuery(tx, accounts, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [tx.name, tx.category, tx.type, tx.date, String(tx.amount), accountName(accounts, tx.accountId)]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export function sumByType(transactions, type) {
  return transactions.filter((tx) => tx.type === type).reduce((sum, tx) => sum + tx.amount, 0);
}

export function spentByCategory(transactions) {
  return transactions.reduce((totals, tx) => {
    if (tx.type !== "expense") return totals;
    totals[tx.category] = (totals[tx.category] || 0) + tx.amount;
    return totals;
  }, {});
}

export function addTransaction(transactions, accounts, draft) {
  const id = transactions.reduce((max, tx) => Math.max(max, tx.id), 0) + 1;
  const tx = { ...draft, id };
  const nextAccounts = accounts.map((account) => {
    if (account.id !== tx.accountId) return account;
    const delta = tx.type === "income" ? tx.amount : -tx.amount;
    return { ...account, balance: Math.round((account.balance + delta) * 100) / 100 };
  });
  return { transactions: [tx, ...transactions], accounts: nextAccounts };
}
