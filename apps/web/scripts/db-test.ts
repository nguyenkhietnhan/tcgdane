// Runs the pgTAP tests of db/tests on a throwaway database in the local container, built from
// db/migrations, so local data is neither needed nor changed (SCRUM-123).
//   npm run db:test
import { spawnSync } from "node:child_process";
import { localAdminUrl, migrate } from "../src/lib/db-migrate/index.ts";
import { DB_DIR, sqlFiles, withClient } from "./db-shared.ts";

const TEST_DB = "tcgdane_test";
const adminUrl = localAdminUrl(process.env);
const dropTestDatabase = () =>
  withClient(adminUrl, (client) => client.query(`drop database if exists ${TEST_DB} with (force)`));

try {
  await dropTestDatabase();
  await withClient(adminUrl, (client) => client.query(`create database ${TEST_DB}`));
  try {
    await withClient(localAdminUrl(process.env, TEST_DB), async (client) => {
      await migrate(client, sqlFiles("migrations"));
      for (const file of sqlFiles("local")) await client.query(file.sql);
    });
    const tests = spawnSync(
      "docker",
      ["compose", "exec", "-T", "db", "sh", "-c", `pg_prove -U postgres -d ${TEST_DB} /db-tests/*.sql`],
      { cwd: `${DB_DIR}/..`, stdio: "inherit" },
    );
    process.exitCode = tests.status ?? 1;
  } finally {
    await dropTestDatabase();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
