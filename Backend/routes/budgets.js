import { Router } from "express";
import { pool } from "../db/pool.js";
import authenticate from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

function serializeBudget(row) {
  return { id: row.id, category: row.category, limit: Number(row.limit_amount), month: row.month };
}

router.get("/", async (req, res, next) => {
  const month = typeof req.query.month === "string" ? req.query.month : new Date().toISOString().slice(0, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return res.status(400).json({ error: "Month must use YYYY-MM format." });
  }
  try {
    const result = await pool.query(
      `SELECT id, category, limit_amount, month FROM budgets
       WHERE user_id = $1 AND month = $2 ORDER BY category`,
      [req.user.id, month],
    );
    res.json(result.rows.map(serializeBudget));
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  const body = req.body || {};
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const limit = Number(body.limit);
  const month = typeof body.month === "string" ? body.month : new Date().toISOString().slice(0, 7);
  if (!category || category.length > 80 || !Number.isFinite(limit) || limit <= 0 || limit > 9999999999.99 || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return res.status(400).json({ error: "Provide a category, positive limit, and month in YYYY-MM format." });
  }

  try {
    const result = await pool.query(
      `INSERT INTO budgets (user_id, category, limit_amount, month)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, category, month)
       DO UPDATE SET limit_amount = EXCLUDED.limit_amount
       RETURNING id, category, limit_amount, month`,
      [req.user.id, category, limit, month],
    );
    res.status(201).json(serializeBudget(result.rows[0]));
  } catch (error) {
    next(error);
  }
});

export default router;
