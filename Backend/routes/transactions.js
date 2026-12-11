import { Router } from "express";
import { pool } from "../db/pool.js";
import { delCache, getCache, setCache } from "../lib/redis.js";
import authenticate from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

function serializeTransaction(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    type: row.type,
    amount: Number(row.amount),
    date: row.transaction_date,
    accountId: row.account_id,
  };
}

router.get("/", async (req, res, next) => {
  const cacheKey = `transactions:${req.user.id}`;
  const cached = await getCache(cacheKey);
  if (cached) return res.json(cached);

  try {
    const result = await pool.query(
      `SELECT id, name, category, type, amount, transaction_date, account_id
       FROM transactions WHERE user_id = $1
       ORDER BY transaction_date DESC, id DESC LIMIT 500`,
      [req.user.id],
    );
    const transactions = result.rows.map(serializeTransaction);
    await setCache(cacheKey, transactions, 45);
    res.json(transactions);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  const { name, category, type, amount, date, accountId } = req.body || {};
  const parsedDate = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00.000Z`)
    : null;
  const validDate = parsedDate !== null &&
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date &&
    parsedDate.getUTCFullYear() > 0;
  if (
    typeof name !== "string" || !name.trim() || name.trim().length > 120 ||
    typeof category !== "string" || !category.trim() || category.trim().length > 80 ||
    !["income", "expense"].includes(type) ||
    !Number.isFinite(Number(amount)) || Number(amount) <= 0 || Number(amount) > 9999999999.99 ||
    !validDate ||
    typeof accountId !== "string" || !accountId.trim() || accountId.length > 80
  ) {
    return res.status(400).json({ error: "Provide a name, category, valid type, positive amount, date, and account." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO transactions (user_id, name, category, type, amount, transaction_date, account_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, name, category, type, amount, transaction_date, account_id`,
      [req.user.id, name.trim(), category.trim(), type, Number(amount), date, accountId.trim()],
    );
    await delCache(`transactions:${req.user.id}`);
    res.status(201).json(serializeTransaction(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: "Transaction id must be numeric." });
  try {
    const result = await pool.query(
      "DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id],
    );
    if (!result.rowCount) return res.status(404).json({ error: "Transaction not found." });
    await delCache(`transactions:${req.user.id}`);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
