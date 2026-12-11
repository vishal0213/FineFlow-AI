import "dotenv/config";
import cors from "cors";
import express from "express";
import { initializeDatabase, pool, requireDatabase } from "./db/pool.js";
import aiRoutes from "./routes/ai.js";
import authRoutes from "./routes/auth.js";
import budgetRoutes from "./routes/budgets.js";
import transactionRoutes from "./routes/transactions.js";

const app = express();
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("Origin is not allowed by CORS."));
  },
}));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", databaseConfigured: Boolean(pool) });
});

app.use("/api/auth", requireDatabase, authRoutes);
app.use("/api/transactions", requireDatabase, transactionRoutes);
app.use("/api/budgets", requireDatabase, budgetRoutes);
app.use("/api/ai", requireDatabase, aiRoutes);

app.use((error, _req, res, _next) => {
  console.error("Request failed:", error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Request body must be valid JSON." });
  }
  if (error.message === "Origin is not allowed by CORS.") {
    return res.status(403).json({ error: error.message });
  }
  res.status(500).json({ error: "An unexpected server error occurred." });
});

if (pool) {
  try {
    await initializeDatabase();
    console.log("Database schema is ready.");
  } catch (error) {
    console.error("Database initialization failed:", error);
    process.exitCode = 1;
    await pool.end();
    throw error;
  }
}

app.listen(port, () => {
  console.log(`FineFlow API listening on http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    if (pool) await pool.end();
    process.exit(0);
  });
}
