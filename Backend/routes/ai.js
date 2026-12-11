import { Router } from "express";
import { pool } from "../db/pool.js";
import authenticate from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

function makeFallback(message, totals, categories) {
  const query = message.toLowerCase();
  const income = Number(totals.income);
  const expenses = Number(totals.expenses);
  const savings = income - expenses;
  const top = categories[0];

  if (query.includes("overspend") || query.includes("spend") || query.includes("expense")) {
    return top
      ? `${top.category} is your largest spending category at ₹${Number(top.total).toLocaleString("en-IN")}. Your recorded expenses total ₹${expenses.toLocaleString("en-IN")}.`
      : "You have no recorded expenses yet. Add transactions to get personalized spending insights.";
  }
  if (query.includes("budget")) {
    return top
      ? `${top.category} is currently your largest spending category. Set a monthly cap near your recent spending, then review it weekly.`
      : "Start with a small monthly cap for essential categories, then adjust it as you record expenses.";
  }
  if (query.includes("save")) {
    return `Your recorded income is ₹${income.toLocaleString("en-IN")} and expenses are ₹${expenses.toLocaleString("en-IN")}, leaving ₹${savings.toLocaleString("en-IN")} before other adjustments. Review your largest category${top ? ` (${top.category})` : ""} for potential savings.`;
  }
  return `From your recorded transactions, income is ₹${income.toLocaleString("en-IN")}, expenses are ₹${expenses.toLocaleString("en-IN")}, and the difference is ₹${savings.toLocaleString("en-IN")}.${top ? ` Your largest expense category is ${top.category}.` : ""}`;
}

router.post("/chat", async (req, res, next) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 1000) {
    return res.status(400).json({ error: "Message must be between 1 and 1000 characters." });
  }

  try {
    const result = await pool.query(
      `SELECT type, category, SUM(amount) AS total
       FROM transactions WHERE user_id = $1
       GROUP BY type, category`,
      [req.user.id],
    );

    const totals = { income: 0, expenses: 0 };
    const categories = [];

    for (const row of result.rows) {
      if (row.type === "income") {
        totals.income += Number(row.total);
      } else {
        totals.expenses += Number(row.total);
        categories.push({ category: row.category, total: Number(row.total) });
      }
    }

    categories.sort((a, b) => b.total - a.total);

    if (!process.env.AI_API_KEY) {
      return res.json({
        reply: makeFallback(message, totals, categories),
        source: "local-summary",
      });
    }

    const promptText = `You are a concise personal finance assistant. Only use this aggregated transaction summary and never invent facts. Currency is INR. Summary: income ₹${totals.income.toFixed(2)}, expenses ₹${totals.expenses.toFixed(2)}, spending by category: ${JSON.stringify(categories)}. User question: ${message}`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": process.env.AI_API_KEY,
        },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: promptText }],
            },
          ],
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`AI provider request failed: HTTP ${response.status}\n${errorText}`);
      return res.status(502).json({
        error: "The AI provider could not complete the request.",
        status: response.status,
        details: errorText,
      });
    }

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({ error: "The AI provider returned an empty response." });
    }

    return res.json({ reply, source: "ai" });
  } catch (error) {
    if (error.name === "TimeoutError") {
      return res.status(504).json({ error: "The AI provider request timed out." });
    }
    return next(error);
  }
});

export default router;