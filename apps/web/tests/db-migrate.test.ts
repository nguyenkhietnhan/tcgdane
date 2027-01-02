import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { localAdminUrl, migrate, migrationTarget, pendingMigrations, type Client } from "@/lib/db-migrate";

const root = path.join(__dirname, "..", "..", "..");
const sqlIn = (dir: string) =>
  readdirSync(path.join(root, dir))
    .filter((name) => name.endsWith(".sql"))
    .sort();
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

// A server that records what it was asked and can fail on one statement.
function fakeClient(applied: string[], failOn?: string) {
  const log: string[] = [];
  const client: Client = {
    async query(sql, values) {
      log.push(values ? `${sql} ${values.join(",")}` : sql);
      if (failOn && sql === failOn) throw new Error("boom");
      return { rows: sql.startsWith("select name") ? applied.map((name) => ({ name })) : [] };
    },
  };
  return { client, log };
}

const files = [
  { name: "2.sql", sql: "two" },
  { name: "1.sql", sql: "one" },
  { name: "3.sql", sql: "three" },
];

describe("migration runner (SCRUM-123)", () => {
  it("takes the files not yet applied, in name order", () => {
    expect(pendingMigrations(files, ["2.sql"]).map((f) => f.name)).toEqual(["1.sql", "3.sql"]);
  });

  it("applies each in its own transaction and records it", async () => {
    const { client, log } = fakeClient(["1.sql"]);
    await expect(migrate(client, files)).resolves.toEqual(["2.sql", "3.sql"]);
    const from = log.indexOf("two") - 1;
    expect(log.slice(from, from + 4)).toEqual([
      "begin",
      "two",
      "insert into app.schema_migration (name) values ($1) 2.sql",
      "commit",
    ]);
    expect(log).not.toContain("one");
  });

  it("applies nothing on a second run", async () => {
    const { client } = fakeClient(["1.sql", "2.sql", "3.sql"]);
    await expect(migrate(client, files)).resolves.toEqual([]);
  });

  it("rolls a failing file back, names it and stops", async () => {
    const { client, log } = fakeClient([], "two");
    await expect(migrate(client, files)).rejects.toThrow("2.sql: boom");
    expect(log).toContain("rollback");
    expect(log.filter((line) => line.endsWith(" 2.sql"))).toEqual([]);
    expect(log).not.toContain("three");
    expect(log.at(-1)).toContain("pg_advisory_unlock");
  });

  it("keeps the first error when the connection is gone", async () => {
    const client: Client = {
      async query(sql) {
        if (sql === "one") throw new Error("lost");
        if (sql === "rollback" || sql.includes("unlock")) throw new Error("closed");
        return { rows: [] };
      },
    };
    await expect(migrate(client, files)).rejects.toThrow("1.sql: lost");
  });

  it("gives the local login only to the local server", () => {
    const remote = { DATABASE_ADMIN_URL: "postgresql://admin@db.example.com/app" };
    expect(migrationTarget(remote, [])).toEqual({ local: false, url: remote.DATABASE_ADMIN_URL });
    expect(migrationTarget(remote, ["--local"])).toEqual({ local: true, url: localAdminUrl({}) });
    expect(migrationTarget({}, [])).toEqual({ local: true, url: localAdminUrl({}) });
  });

  it("uses the local port from the environment", () => {
    expect(localAdminUrl({})).toContain("@127.0.0.1:5432/tcgdane");
    expect(localAdminUrl({ TCGDANE_DB_PORT: "6000" }, "other")).toContain(":6000/other");
  });
});

describe("plain PostgreSQL schema (SCRUM-123)", () => {
  const migrations = sqlIn("db/migrations");

  it("has a copy of every Supabase migration", () => {
    for (const name of sqlIn("supabase/migrations")) expect(migrations).toContain(name);
  });

  it("has a port of every database test", () => {
    const tests = sqlIn("db/tests");
    for (const name of sqlIn("supabase/tests/database")) expect(tests).toContain(name);
  });

  it("uses nothing from Supabase and only the allowed extensions", () => {
    for (const name of migrations) {
      const sql = read(`db/migrations/${name}`);
      expect(sql, name).not.toMatch(/\bauth\.|request\.jwt|extensions\./);
      for (const [, extension] of sql.matchAll(/create extension (?:if not exists )?(\w+)/gi)) {
        expect(["pg_trgm", "pgcrypto"], name).toContain(extension);
      }
    }
  });
});
