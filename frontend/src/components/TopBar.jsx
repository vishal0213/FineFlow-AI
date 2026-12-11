import { Search, Bell } from "lucide-react";
import FinFlowLogo from "./FinFlowLogo";

export default function TopBar({ searchQuery, setSearchQuery, user, onSignIn, onSignOut }) {
  const displayName = user?.name || user?.email || "User";
  return (
    <header className="flex items-center justify-between gap-4 px-4 sm:px-7 pt-5 pb-2">
      <div className="flex items-center gap-3 w-full max-w-md">
        <div className="lg:hidden shrink-0">
          <FinFlowLogo size={28} showText={false} />
        </div>

        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search anything... (e.g. transactions, insights)"
            className="w-full bg-white/85 backdrop-blur-sm border border-slate-200/80 focus:border-purple-300 focus:ring-2 focus:ring-purple-100 rounded-full pl-10 pr-14 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all"
          />
          <span className="hidden sm:inline-block text-[11px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md absolute right-3.5 top-1/2 -translate-y-1/2">
            ⌘ K
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          aria-label="Notifications"
          className="relative w-10 h-10 rounded-full bg-white/85 border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-white transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-2.5 right-2.5" />
        </button>

        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            title={`Signed in as ${user.email}. Click to sign out.`}
            aria-label={`Sign out ${displayName}`}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-200 via-purple-100 to-slate-200 border border-white shadow-2xs flex items-center justify-center text-xs font-bold text-slate-800 select-none cursor-pointer"
          >
            {displayName.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2.5 cursor-pointer"
          >
            Sign in
          </button>
        )}
      </div>
    </header>
  );
}