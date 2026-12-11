import { Plus, Minus, Wallet, CreditCard, PiggyBank, ArrowUpRight, Wifi } from "lucide-react";
import { formatINR } from "../lib/format";

export default function HeroSummary({
  onQuickAction,
  income = 78420,
  expenses = 52870,
  savings = 25550,
  balance = 124850,
}) {
  return (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      {/* Left 7 Cols: Greeting + Buttons + 3 KPI Cards */}
      <div className="xl:col-span-7 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, Vishal! 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Let&apos;s make your money work smarter today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onQuickAction("income")}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full transition-colors cursor-pointer"
            >
              <span>Add Income</span>
              <Plus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onQuickAction("expense")}
              className="inline-flex items-center gap-2 bg-purple-100/90 hover:bg-purple-200/80 text-slate-900 text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full transition-colors cursor-pointer"
            >
              <span>Add Expense</span>
              <Minus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-3xl bg-white/85 backdrop-blur-sm border border-white p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Wallet className="w-4 h-4 text-slate-700" />
              <span>Monthly Income</span>
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-900 mt-2">{formatINR(income)}</p>
            <p className="text-xs font-medium text-emerald-600 mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+8.2%</span>
            </p>
          </div>

          <div className="rounded-3xl bg-white/85 backdrop-blur-sm border border-white p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <CreditCard className="w-4 h-4 text-slate-700" />
              <span>Monthly Expenses</span>
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-900 mt-2">{formatINR(expenses)}</p>
            <p className="text-xs font-medium text-rose-500 mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+3.1%</span>
            </p>
          </div>

          <div className="rounded-3xl bg-white/85 backdrop-blur-sm border border-white p-4 shadow-2xs">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <PiggyBank className="w-4 h-4 text-slate-700" />
              <span>Savings</span>
            </div>
            <p className="text-lg sm:text-xl font-bold text-slate-900 mt-2">{formatINR(savings)}</p>
            <p className="text-xs font-medium text-emerald-600 mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>+14.7%</span>
            </p>
          </div>
        </div>
      </div>

      {/* Right 5 Cols: Floating Layered Balance Cards */}
      <div className="xl:col-span-5 flex flex-col items-center justify-center py-2">
        <div className="relative w-full max-w-sm h-48 flex items-center justify-center">
          {/* Back Layer Card 3 */}
          <div className="w-64 sm:w-72 h-40 rounded-3xl bg-slate-800/85 translate-x-10 -translate-y-2 rotate-6 absolute shadow-sm" />
          {/* Middle Layer Card 2 */}
          <div className="w-64 sm:w-72 h-40 rounded-3xl bg-emerald-100/95 border border-white translate-x-5 -translate-y-1 rotate-3 absolute shadow-xs" />
          {/* Front Main Balance Card */}
          <div className="relative w-64 sm:w-72 h-40 rounded-3xl bg-gradient-to-br from-indigo-100 via-purple-50 to-white border border-white p-5 flex flex-col justify-between shadow-sm">
            <div className="flex items-start justify-between">
              <span className="text-xs font-medium text-slate-600">Total Balance</span>
              <Wifi className="w-4 h-4 text-slate-400 rotate-90" />
            </div>

            <div>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {formatINR(balance)}
              </p>
              <p className="text-xs font-medium text-emerald-700 mt-1">
                ↑ +12.5%
              </p>
            </div>
          </div>
        </div>

        {/* Dots Indicator */}
        <div className="flex items-center gap-1.5 mt-2">
          <span className="w-2 h-2 rounded-full bg-slate-800" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
        </div>
      </div>
    </section>
  );
}