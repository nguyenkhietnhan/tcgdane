// Runs Playwright against a throwaway database (SCRUM-132) and, locally, on a free port, so neither a
// stale dev server nor the developer's data gets in the way. Needs `npm run db:up`.
// With a set E2E_BASE_URL the app is already running: no database is made, and E2E_DATABASE_URL must
// name the one that app reads. Pass Playwright flags after the command.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

const root = path.resolve(import.meta.dirname, "../..");
// The ports of docker-compose.yml, which also reads this file.
try {
  process.loadEnvFile(path.join(root, ".env"));
} catch {
  // No .env file: the defaults apply.
}

const env = { ...process.env };
let database;
if (!env.E2E_BASE_URL) {
  let port = 3000;
  if (!env.CI) {
    port = await freePort();
    env.E2E_PORT = String(port);
    // Its own build folder (git-ignored, listed in tsconfig.json), because Next locks ".next" while another dev server uses it.
    env.NEXT_DIST_DIR = ".next-e2e";
    console.log(`e2e: starting the app on a free port, http://localhost:${port}`);
  }
  database = env.CI ? "tcgdane_e2e" : `tcgdane_e2e_${port}`;
  const dbPort = env.TCGDANE_DB_PORT || "5432";
  const address = (user) => `postgresql://${user}:tcgdane@127.0.0.1:${dbPort}/${database}`;
  // These win over apps/web/.env.local, which Next reads without replacing what is set.
  Object.assign(env, {
    E2E_BASE_URL: `http://localhost:${port}`,
    E2E_DATABASE_URL: address("postgres"),
    DATABASE_URL: address("tcgdane_app"),
    JOB_DATABASE_URL: address("tcgdane_jobs"),
    APP_URL: `http://localhost:${port}`,
    AUTH_URL: `http://localhost:${port}`,
    BETTER_AUTH_SECRET: "e2e-only-secret-not-used-anywhere-else",
    MAIL_HOST: "127.0.0.1",
    MAIL_PORT: env.TCGDANE_SMTP_PORT || "1025",
    STORAGE_MODE: "local",
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
  });
}

const databaseScript = (action) =>
  spawnSync(process.execPath, [path.join(root, "apps/web/scripts/e2e-db.ts"), action, database], {
    stdio: "inherit",
    env,
  }).status;

if (database && databaseScript("create") !== 0) {
  databaseScript("drop"); // What a half-applied migration left behind.
  process.exit(1);
}
// Ctrl+C reaches Playwright too: wait for it to end, so that the database is still dropped.
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => {});

const child = spawn("npx", ["playwright", "test", ...process.argv.slice(2)], {
  stdio: "inherit",
  env,
  shell: true,
});
child.on("exit", (code) => {
  if (env.NEXT_DIST_DIR) {
    fs.rmSync(path.join(root, "apps/web", env.NEXT_DIST_DIR), { recursive: true, force: true });
  }
  if (database) databaseScript("drop");
  process.exit(code ?? 1);
});
