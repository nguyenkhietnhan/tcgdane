// Applies the pending migrations of db/migrations (SCRUM-123).
//   npm run db:migrate
// --local also runs db/local (the local app login); never use it on a hosted database.
import { localAdminUrl, migrate } from "../src/lib/db-migrate/index.ts";
import { sqlFiles, withClient } from "./db-shared.ts";

const local = process.argv.includes("--local");
const url = process.env.DATABASE_ADMIN_URL || localAdminUrl(process.env);

try {
  // --local adds a login with a public password, so it refuses any other computer.
  if (local && !["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname)) {
    throw new Error("--local only works on this computer; DATABASE_ADMIN_URL points elsewhere.");
  }
  await withClient(url, async (client) => {
    const applied = await migrate(client, sqlFiles("migrations"));
    console.log(applied.length ? `Applied:\n  ${applied.join("\n  ")}` : "Nothing to apply.");
    if (local) {
      for (const file of sqlFiles("local")) await client.query(file.sql);
    }
  });
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
