import { useState } from "react";

export default function SettingsView({ searchQuery }) {
  const [profile, setProfile] = useState({
    name: "Vishal",
    email: "vishal@finflow.app",
  });
  const [prefs, setPrefs] = useState({
    alerts: true,
    digest: false,
  });
  const [saved, setSaved] = useState(false);

  const query = searchQuery.trim().toLowerCase();
  const sections = [
    { id: "profile", title: "Profile", text: "name email display" },
    { id: "notifications", title: "Notifications", text: "budget alerts monthly digest" },
    { id: "preferences", title: "Preferences", text: "currency inr appearance pastel" },
  ].filter((section) => !query || `${section.title} ${section.text}`.toLowerCase().includes(query));

  const show = (id) => sections.some((section) => section.id === id);

  function markSaved() {
    setSaved(true);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">Profile and a few preferences for this session.</p>
        </div>
        {saved && <p className="text-xs font-medium text-emerald-700">Saved</p>}
      </div>

      {sections.length === 0 && (
        <p className="text-xs text-slate-500 py-10 text-center rounded-3xl bg-white/85 border border-white">
          No settings match “{searchQuery.trim()}”.
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {show("profile") && (
          <section className="rounded-3xl bg-white/85 border border-white p-5 shadow-2xs space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Profile</h2>
            <label className="block">
              <span className="text-[11px] font-medium text-slate-500">Display name</span>
              <input
                value={profile.name}
                onChange={(event) => {
                  setProfile((prev) => ({ ...prev, name: event.target.value }));
                  markSaved();
                }}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-medium text-slate-500">Email</span>
              <input
                type="email"
                value={profile.email}
                onChange={(event) => {
                  setProfile((prev) => ({ ...prev, email: event.target.value }));
                  markSaved();
                }}
                className="mt-1 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
              />
            </label>
          </section>
        )}

        {show("notifications") && (
          <section className="rounded-3xl bg-white/85 border border-white p-5 shadow-2xs space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
            <Toggle
              label="Budget alerts"
              hint="A nudge when a category crosses 80%."
              checked={prefs.alerts}
              onChange={() => {
                setPrefs((prev) => ({ ...prev, alerts: !prev.alerts }));
                markSaved();
              }}
            />
            <Toggle
              label="Monthly digest"
              hint="One summary when the month closes."
              checked={prefs.digest}
              onChange={() => {
                setPrefs((prev) => ({ ...prev, digest: !prev.digest }));
                markSaved();
              }}
            />
          </section>
        )}

        {show("preferences") && (
          <section className="rounded-3xl bg-white/85 border border-white p-5 shadow-2xs lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-900">Preferences</h2>
            <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50/80 px-4 py-3">
                <dt className="text-[11px] font-medium text-slate-500">Currency</dt>
                <dd className="text-sm font-medium text-slate-900 mt-1">INR · Indian Rupee</dd>
              </div>
              <div className="rounded-2xl bg-slate-50/80 px-4 py-3">
                <dt className="text-[11px] font-medium text-slate-500">Appearance</dt>
                <dd className="text-sm font-medium text-slate-900 mt-1">Pastel sage</dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      onClick={onChange}
      className="w-full flex items-center justify-between gap-3 rounded-2xl bg-slate-50/80 px-4 py-3 text-left cursor-pointer"
    >
      <span>
        <span className="block text-sm font-medium text-slate-900">{label}</span>
        <span className="block text-[11px] text-slate-500 mt-0.5">{hint}</span>
      </span>
      <span className={`w-10 h-6 rounded-full p-0.5 transition-colors ${checked ? "bg-slate-900" : "bg-slate-200"}`}>
        <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${checked ? "translate-x-4" : ""}`} />
      </span>
    </button>
  );
}
