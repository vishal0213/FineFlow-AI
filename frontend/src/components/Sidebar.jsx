import {
  Home,
  ArrowLeftRight,
  Wallet,
  Target,
  Sparkles,
  Settings,
  Send,
} from "lucide-react";
import FinFlowLogo from "./FinFlowLogo";

const navItems = [
  { id: "home", label: "Home", icon: Home },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "accounts", label: "Accounts", icon: Wallet },
  { id: "budgets", label: "Budgets & Goals", icon: Target },
  { id: "insights", label: "Insights & Tips", icon: Sparkles },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  return (
    <aside className="w-full lg:w-56 shrink-0 bg-white/75 backdrop-blur-md border-b lg:border-b-0 lg:border-r border-slate-200/70 px-4 py-5 flex lg:flex-col justify-between gap-4">
      <div className="space-y-6">
        <div className="px-2">
          <FinFlowLogo size={32} showText={true} />
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? "bg-purple-100/80 text-slate-900 font-semibold shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-slate-900" : "text-slate-500"
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:block pt-4">
        <button
          type="button"
          className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium py-3 px-4 rounded-full transition-colors cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send Money</span>
        </button>
      </div>
    </aside>
  );
}