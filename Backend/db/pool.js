import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;
const schemaPath = fileURLToPath(new URL("./schema.sql", import.meta.url));

export const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })
  : null;

export async function initializeDatabase() {
  if (!pool) return false;
  const schema = await readFile(schemaPath, "utf8");
  await pool.query(schema);
  return true;
}

export function requireDatabase(_req, res, next) {
  if (!pool) {
    return res.status(503).json({ error: "Database is not configured. Set DATABASE_URL to enable accounts and persistence." });
  }
  next();
}
