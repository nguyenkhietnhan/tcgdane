// Applies the SQL files of db/ to a PostgreSQL server (SCRUM-123). Each migration is applied
// once, in name order, in its own transaction, and recorded in app.schema_migration.

export type SqlFile = { name: string; sql: string };

/** The part of a pg client the runner needs. */
export type Client = {
  query(sql: string, values?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
};

// Any fixed number: it only has to be the same for every run of this runner.
const LOCK_ID = 748_211_123;

export function pendingMigrations(files: SqlFile[], applied: Iterable<string>): SqlFile[] {
  const done = new Set(applied);
  return files
    .filter((file) => !done.has(file.name))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

async function inTransaction(client: Client, run: () => Promise<void>): Promise<void> {
  await client.query("begin");
  try {
    await run();
    await client.query("commit");
  } catch (error) {
    // On a lost connection the rollback fails too; the first error is the one to report.
    await client.query("rollback").catch(() => {});
    throw error;
  }
}

/** Returns the names of the migrations applied by this run. */
export async function migrate(client: Client, files: SqlFile[]): Promise<string[]> {
  // Released when the connection closes; a second run waits here.
  await client.query("select pg_advisory_lock($1)", [LOCK_ID]);
  try {
    await inTransaction(client, async () => {
      await client.query(`
        create schema if not exists app;
        create table if not exists app.schema_migration (
          name text primary key,
          applied_at timestamptz not null default now()
        );
        alter table app.schema_migration enable row level security;
      `);
    });
    const { rows } = await client.query("select name from app.schema_migration");
    const pending = pendingMigrations(files, rows.map((row) => String(row.name)));
    for (const file of pending) {
      try {
        await inTransaction(client, async () => {
          await client.query(file.sql);
          await client.query("insert into app.schema_migration (name) values ($1)", [file.name]);
        });
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new Error(`${file.name}: ${reason}`, { cause: error });
      }
    }
    return pending.map((file) => file.name);
  } finally {
    // Closing the connection releases it anyway, so a failure here must not hide an earlier one.
    await client.query("select pg_advisory_unlock($1)", [LOCK_ID]).catch(() => {});
  }
}

/** The superuser address of the local database in docker-compose.yml. */
export function localAdminUrl(env: Record<string, string | undefined>, database = "tcgdane"): string {
  const port = env.TCGDANE_DB_PORT || "5432";
  return `postgresql://postgres:tcgdane@127.0.0.1:${port}/${database}`;
}

/**
 * Which server db:migrate works on. The local one, which also gets the local app login, when
 * --local is given or DATABASE_ADMIN_URL is empty. The local address is always built here, so
 * the login and its public password can never reach another server.
 */
export function migrationTarget(env: Record<string, string | undefined>, args: string[]) {
  const local = args.includes("--local") || !env.DATABASE_ADMIN_URL;
  return { local, url: local ? localAdminUrl(env) : (env.DATABASE_ADMIN_URL as string) };
}
