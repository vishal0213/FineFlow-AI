import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import HeroSummary from "./components/HeroSummary";
import AssistantCard from "./components/AssistantCard";
import RecentTransactions from "./components/RecentTransactions";
import TransactionModal from "./components/TransactionModal";
import TransactionsView from "./components/views/TransactionsView";
import AccountsView from "./components/views/AccountsView";
import BudgetsView from "./components/views/BudgetsView";
import InsightsView from "./components/views/InsightsView";
import SettingsView from "./components/views/SettingsView";
import { BUDGETS, SEED_ACCOUNTS, SEED_TRANSACTIONS, addTransaction, sumByType } from "./data/finance";
import { formatINR } from "./lib/format";
import { api } from "./lib/api";
import AuthModal from "./components/AuthModal";

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [transactions, setTransactions] = useState(SEED_TRANSACTIONS);
  const [accounts, setAccounts] = useState(SEED_ACCOUNTS);
  const [modalType, setModalType] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [budgets, setBudgets] = useState(BUDGETS);
  const [notice, setNotice] = useState("");

  const income = sumByType(transactions, "income");
  const expenses = sumByType(transactions, "expense");
  const savings = income - expenses;
  const balance = accounts.reduce((sum, account) => sum + account.balance, 0);

  useEffect(() => {
    if (!notice) return undefined;
    const id = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    const storedToken = window.localStorage.getItem("finflow.token");
    const storedUser = window.localStorage.getItem("finflow.user");
    if (!storedToken || !storedUser) return undefined;

    let cachedUser;
    try {
      cachedUser = JSON.parse(storedUser);
    } catch {
      window.localStorage.removeItem("finflow.user");
      window.localStorage.removeItem("finflow.token");
      return undefined;
    }
    let active = true;
    setToken(storedToken);
    setUser(cachedUser);
    api.me(storedToken).then(({ user: verifiedUser }) => {
      if (!active) return;
      setUser(verifiedUser);
      window.localStorage.setItem("finflow.user", JSON.stringify(verifiedUser));
      return loadUserData(storedToken, active);
    }).catch((error) => {
      if (!active) return;
      if (error.status === 401) {
        clearAuth();
      } else {
        setNotice("Backend is unavailable. Your demo data is still available.");
      }
    });
    return () => { active = false; };
  }, []);

  function selectTab(id) {
    setActiveTab(id);
    setModalType(null);
  }

  async function loadUserData(accessToken, isActive = true) {
    const [transactionResult, budgetResult] = await Promise.allSettled([
      api.transactions(accessToken),
      api.budgets(accessToken, new Date().toISOString().slice(0, 7)),
    ]);
    if (!isActive) return;
    if (transactionResult.status === "fulfilled") setTransactions(transactionResult.value);
    if (budgetResult.status === "fulfilled") setBudgets(budgetResult.value);
    const failed = [transactionResult, budgetResult].some((result) => result.status === "rejected");
    if (failed) setNotice("Could not sync all data. Your current demo data remains available.");
    return !failed;
  }

  function clearAuth() {
    window.localStorage.removeItem("finflow.token");
    window.localStorage.removeItem("finflow.user");
    setToken("");
    setUser(null);
    setBudgets(BUDGETS);
    setTransactions(SEED_TRANSACTIONS);
    setAccounts(SEED_ACCOUNTS);
  }

  async function handleAuthenticated(result) {
    setToken(result.token);
    setUser(result.user);
    window.localStorage.setItem("finflow.token", result.token);
    window.localStorage.setItem("finflow.user", JSON.stringify(result.user));
    setAuthOpen(false);
    try {
      const synced = await loadUserData(result.token);
      if (synced) setNotice(`Signed in as ${result.user.name}.`);
    } catch {
      setNotice("Signed in. Backend data could not be loaded; demo data remains available.");
    }
  }

  async function saveTransaction(draft) {
    if (token) {
      try {
        const transaction = await api.createTransaction(token, draft);
        setTransactions((current) => [transaction, ...current]);
        setModalType(null);
        setNotice(`${draft.type === "income" ? "Income" : "Expense"} of ${formatINR(draft.amount)} added.`);
        return;
      } catch (error) {
        if (!(error instanceof TypeError)) {
          setNotice(error.message || "Could not save this transaction.");
          return;
        }
      }
    }
    const next = addTransaction(transactions, accounts, draft);
    setTransactions(next.transactions);
    setAccounts(next.accounts);
    setModalType(null);
    const account = next.accounts.find((item) => item.id === draft.accountId);
    setNotice(
      `${draft.type === "income" ? "Income" : "Expense"} of ${formatINR(draft.amount)} added to ${account?.name || "your account"}.`
    );
  }

  async function deleteTransaction(transaction) {
    if (!window.confirm(`Delete "${transaction.name}"?`)) return;
    if (token) {
      try {
        await api.deleteTransaction(token, transaction.id);
      } catch (error) {
        if (!(error instanceof TypeError)) {
          setNotice(error.message || "Could not delete this transaction.");
          return;
        }
      }
    }
    setTransactions((current) => current.filter((item) => String(item.id) !== String(transaction.id)));
    setNotice("Transaction deleted.");
  }

  async function saveBudget(budget) {
    const month = new Date().toISOString().slice(0, 7);
    if (token) {
      try {
        const savedBudget = await api.saveBudget(token, { ...budget, month });
        setBudgets((current) => [
          ...current.filter((item) => item.category.toLowerCase() !== savedBudget.category.toLowerCase()),
          { ...savedBudget, label: savedBudget.category },
        ]);
        setNotice("Budget saved.");
        return;
      } catch (error) {
        if (!(error instanceof TypeError)) {
          setNotice(error.message || "Could not save this budget.");
          return;
        }
      }
    }
    setBudgets((current) => [
      ...current.filter((item) => item.category.toLowerCase() !== budget.category.toLowerCase()),
      { ...budget, id: budget.category.toLowerCase(), month },
    ]);
    setNotice("Budget saved locally.");
  }

  const stats = { income, expenses, savings, balance, transactions };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={selectTab} />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          user={user}
          onSignIn={() => setAuthOpen(true)}
          onSignOut={clearAuth}
        />

        <main className="flex-1 px-4 sm:px-7 py-4 space-y-6">
          {activeTab === "home" && (
            <>
              <HeroSummary
                onQuickAction={setModalType}
                income={income}
                expenses={expenses}
                savings={savings}
                balance={balance}
              />
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
                <div className="lg:col-span-2">
                  <AssistantCard stats={stats} token={token} />
                </div>
                <div className="lg:col-span-3">
                  <RecentTransactions
                    transactions={transactions}
                    accounts={accounts}
                    searchQuery={searchQuery}
                    onViewAll={() => selectTab("transactions")}
                  />
                </div>
              </div>
            </>
          )}

          {activeTab === "transactions" && (
            <TransactionsView
              transactions={transactions}
              accounts={accounts}
              searchQuery={searchQuery}
              onAdd={setModalType}
              onDelete={deleteTransaction}
            />
          )}

          {activeTab === "accounts" && <AccountsView accounts={accounts} searchQuery={searchQuery} />}

          {activeTab === "budgets" && (
            <BudgetsView
              transactions={transactions}
              searchQuery={searchQuery}
              budgets={budgets}
              onSaveBudget={saveBudget}
            />
          )}

          {activeTab === "insights" && (
            <InsightsView
              transactions={transactions}
              income={income}
              expenses={expenses}
              savings={savings}
              searchQuery={searchQuery}
            />
          )}

          {activeTab === "settings" && <SettingsView searchQuery={searchQuery} />}
        </main>
      </div>

      {modalType && (
        <TransactionModal
          key={modalType}
          type={modalType}
          accounts={accounts}
          onClose={() => setModalType(null)}
          onSave={saveTransaction}
        />
      )}

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}

      {notice && (
        <div className="fixed bottom-4 right-4 z-40 max-w-xs rounded-full bg-slate-900 text-white text-xs px-4 py-2.5 shadow-lg">
          {notice}
        </div>
      )}
    </div>
  );
}
