import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";

const port = 54000 + Math.floor(Math.random() * 10000);
const serverPath = fileURLToPath(new URL("../server.js", import.meta.url));
const server = spawn(process.execPath, [serverPath], {
  env: { ...process.env, DATABASE_URL: "", NODE_ENV: "test", PORT: String(port) },
  stdio: "ignore",
});
const baseUrl = `http://127.0.0.1:${port}`;

after(async () => {
  if (server.exitCode === null && server.signalCode === null) {
    server.kill();
    await once(server, "exit");
  }
});

test("health and database-unavailable routes respond explicitly", async () => {
  let health;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Backend exited with code ${server.exitCode}.`);
    try {
      health = await fetch(`${baseUrl}/health`);
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  assert.ok(health, "Backend did not start in time.");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok", databaseConfigured: false });

  const unavailable = await fetch(`${baseUrl}/api/transactions`);
  assert.equal(unavailable.status, 503);
  assert.match((await unavailable.json()).error, /DATABASE_URL/);
});
