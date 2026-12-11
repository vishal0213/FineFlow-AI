import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { QUICK_PROMPTS, assistantReply } from "../lib/assistant";
import { api } from "../lib/api";

export default function AssistantCard({ stats, token }) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Ask about this month’s spending, savings, or a budget to try.",
    },
  ]);

  async function send(text) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    setBusy(true);
    let reply;
    try {
      reply = token ? (await api.chat(token, prompt)).reply : assistantReply(prompt, stats);
    } catch (error) {
      reply = error instanceof TypeError
        ? assistantReply(prompt, stats)
        : error.message || "The assistant could not answer right now.";
    }
    setMessages((prev) => [
      ...prev.slice(-7),
      { id: `u-${Date.now()}`, role: "user", text: prompt },
      { id: `a-${Date.now()}`, role: "assistant", text: reply },
    ]);
    setDraft("");
    setBusy(false);
  }

  return (
    <section className="rounded-3xl bg-white/85 backdrop-blur-sm border border-white p-4 sm:p-5 shadow-2xs flex flex-col min-w-0">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-2xl bg-purple-100/80 text-slate-800 flex items-center justify-center">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">FinFlow AI Assistant</h2>
          <p className="text-[11px] text-slate-500">Quick answers from this month’s numbers</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void send(prompt)}
            className="px-3 py-1.5 rounded-full bg-purple-100/70 hover:bg-purple-100 text-[11px] font-medium text-slate-700 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-3 space-y-2 max-h-40 overflow-y-auto pr-1">
        {messages.map((message) => (
          <p
            key={message.id}
            className={`text-xs leading-relaxed rounded-2xl px-3 py-2 ${
              message.role === "user"
                ? "bg-slate-900 text-white ml-6"
                : "bg-slate-50 text-slate-600 mr-4"
            }`}
          >
            {message.text}
          </p>
        ))}
      </div>

      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void send(draft);
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Ask FinFlow AI"
          disabled={busy}
          placeholder="Ask about your money…"
          className="flex-1 min-w-0 bg-white border border-slate-200/80 focus:border-purple-300 focus:ring-2 focus:ring-purple-100 rounded-full px-4 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 outline-none"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={busy}
          className="w-10 h-10 shrink-0 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </section>
  );
}
