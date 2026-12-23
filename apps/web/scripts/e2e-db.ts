// A throwaway database for the browser tests and the delete race check (SCRUM-132), built from db/migrations in the local
// container, so the developer's data is neither read nor changed. Run by e2e/web/run-e2e.mjs.
//   node scripts/e2e-db.ts create|drop <database name>
import { localAdminUrl, migrate } from "../src/lib/db-migrate/index.ts";
import { sqlFiles, withClient } from "./db-shared.ts";

const [action, name] = process.argv.slice(2);

try {
  // Only ever a test database: the name is checked because "create" drops it first.
  if (!/^tcgdane_(e2e(_\d+)?|race)$/.test(name ?? "")) throw new Error(`not a browser test database: ${name}`);
  const server = localAdminUrl(process.env);
  await withClient(server, async (client) => {
    await client.query(`drop database if exists ${name} with (force)`);
    if (action === "create") await client.query(`create database ${name}`);
  });
  if (action === "create") {
    await withClient(localAdminUrl(process.env, name), async (client) => {
      await migrate(client, sqlFiles("migrations"));
      for (const file of sqlFiles("local")) await client.query(file.sql);
    });
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
