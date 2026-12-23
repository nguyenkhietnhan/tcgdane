// Runs the tests that need a real database (SCRUM-131) on a throwaway one in the local container,
// built from db/migrations, so local data is neither needed nor changed.
//   npm run test:accounts
import { spawnSync } from "node:child_process";
import path from "node:path";
import { localAdminUrl, migrate } from "../src/lib/db-migrate/index.ts";
import { sqlFiles, withClient } from "./db-shared.ts";

const TEST_DB = "tcgdane_accounts_test";
const TESTS = ["tests/sign-in-database.test.ts", "tests/ownership.test.ts"];

// Built here from the local settings, so no address from the environment is ever written to.
const server = localAdminUrl(process.env);
const admin = localAdminUrl(process.env, TEST_DB);
const app = new URL(admin);
app.username = "tcgdane_app"; // The login of db/local, with the same public development password.

const drop = () => withClient(server, (client) => client.query(`drop database if exists ${TEST_DB} with (force)`));

try {
  await drop();
  await withClient(server, (client) => client.query(`create database ${TEST_DB}`));
  try {
    await withClient(admin, async (client) => {
      await migrate(client, sqlFiles("migrations"));
      for (const file of sqlFiles("local")) await client.query(file.sql);
    });
    const vitest = path.join(import.meta.dirname, "..", "..", "..", "node_modules", "vitest", "vitest.mjs");
    const tests = spawnSync(process.execPath, [vitest, "run", ...TESTS], {
      cwd: path.join(import.meta.dirname, ".."),
      env: { ...process.env, OWNERSHIP_DATABASE_URL: app.href, OWNERSHIP_ADMIN_URL: admin },
      stdio: "inherit",
    });
    process.exitCode = tests.status ?? 1;
  } finally {
    await drop();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
