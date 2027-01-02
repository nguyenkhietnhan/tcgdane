// Applies the pending migrations of db/migrations (SCRUM-123).
//   npm run db:migrate
// Without DATABASE_ADMIN_URL (or with --local, as db:reset does) it works on the local Docker
// database and also runs db/local (the local app login). With it, it runs the migrations only.
import { migrate, migrationTarget } from "../src/lib/db-migrate/index.ts";
import { sqlFiles, withClient } from "./db-shared.ts";

const { local, url } = migrationTarget(process.env, process.argv.slice(2));

try {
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
