import { Banknote, Building2, Wallet } from "lucide-react";
import { formatINR } from "../../lib/format";

const ICONS = {
  Savings: Building2,
  Current: Wallet,
  Cash: Banknote,
};

const TINTS = {
  hdfc: "from-emerald-50 via-white to-white",
  icici: "from-indigo-50 via-white to-white",
  cash: "from-purple-50 via-white to-white",
};

export default function AccountsView({ accounts, searchQuery }) {
  const query = searchQuery.trim().toLowerCase();
  const visible = accounts.filter((account) => {
    if (!query) return true;
    return `${account.name} ${account.kind} ${account.mask}`.toLowerCase().includes(query);
  });
  const total = accounts.reduce((sum, account) => sum + account.balance, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Accounts</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">Where this month’s balance lives.</p>
      </div>

      <section className="rounded-3xl bg-white/85 border border-white p-5 shadow-2xs flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Combined balance</p>
          <p className="text-3xl font-bold tracking-tight text-slate-900 mt-1">{formatINR(total)}</p>
        </div>
        <p className="text-xs text-slate-500">{accounts.length} accounts · updates when you add a transaction</p>
      </section>

      {visible.length ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {visible.map((account) => {
            const Icon = ICONS[account.kind] || Wallet;
            const share = total > 0 ? Math.max(0, (account.balance / total) * 100) : 0;
            return (
              <article
                key={account.id}
                className={`rounded-3xl border border-white bg-gradient-to-br ${TINTS[account.id] || "from-white to-white"} p-5 shadow-2xs`}
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-2xl bg-white/80 border border-white flex items-center justify-center text-slate-700">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">{account.kind}</span>
                </div>
                <h2 className="text-sm font-semibold text-slate-900 mt-4">{account.name}</h2>
                <p className="text-[11px] text-slate-500">{account.mask}</p>
                <p className={`text-xl font-bold mt-3 ${account.balance < 0 ? "text-rose-600" : "text-slate-900"}`}>
                  {formatINR(account.balance)}
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-white/80 overflow-hidden">
                  <div className="h-full rounded-full bg-slate-800/80" style={{ width: `${Math.min(share, 100)}%` }} />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">{Math.round(share)}% of balance</p>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-500 py-10 text-center rounded-3xl bg-white/85 border border-white">
          No accounts match “{searchQuery.trim()}”.
        </p>
      )}
    </div>
  );
}
