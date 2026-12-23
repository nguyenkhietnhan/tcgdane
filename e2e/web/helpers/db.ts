/**
 * The tests' own way into the database (SCRUM-132): the superuser of the throwaway database that
 * run-e2e.mjs makes, so no access rule stands in the way of seeding and cleaning up.
 */
import pg from "pg";

// Ids and amounts as numbers and dates as "YYYY-MM-DD", as the specs compare them.
pg.types.setTypeParser(pg.types.builtins.INT8, Number);
pg.types.setTypeParser(pg.types.builtins.NUMERIC, Number);
pg.types.setTypeParser(pg.types.builtins.DATE, (value: string) => value);

let pool: pg.Pool | undefined;

export function db(): pg.Pool {
  const connectionString = process.env.E2E_DATABASE_URL;
  if (!connectionString) throw new Error("E2E_DATABASE_URL is not set: run the tests with `npm run e2e`");
  return (pool ??= new pg.Pool({ connectionString, max: 2, allowExitOnIdle: true }));
}

function name(value: string): string {
  if (!/^[a-z_][a-z0-9_]*$/.test(value)) throw new Error(`not a table or column name: ${value}`);
  return `"${value}"`;
}

/** "a=eq.1&b=in.(2,3)" as a where clause, with the values added to `params`. */
function where(filters: [string, string][], params: unknown[]): string {
  const parts = filters.map(([column, filter]) => {
    const [, operator, value] = /^(eq|in)\.(.*)$/s.exec(filter) ?? [];
    if (operator === "eq") return `${name(column)} = $${params.push(value)}`;
    const list = /^\((.*)\)$/s.exec(value ?? "")?.[1];
    if (operator !== "in" || list === undefined) throw new Error(`unknown filter: ${column}=${filter}`);
    return `${name(column)}::text = any($${params.push(list.split(","))})`;
  });
  return parts.length > 0 ? ` where ${parts.join(" and ")}` : "";
}

type Row = Record<string, unknown>;

async function insert(table: string, rows: Row[]): Promise<unknown[]> {
  const made: unknown[] = [];
  for (const row of rows) {
    const columns = Object.keys(row).filter((column) => row[column] !== undefined);
    const result = await db().query(
      `insert into public.${table} (${columns.map(name).join(", ")}) values (${columns.map((_, i) => `$${i + 1}`).join(", ")}) returning *`,
      columns.map((column) => row[column]),
    );
    made.push(...result.rows);
  }
  return made;
}

/**
 * One request on a table, written as "table?column=eq.value&select=a,b&limit=1". Returns the rows:
 * read, added or changed; none for a delete.
 */
export async function call(method: "GET" | "POST" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<unknown[]> {
  const [tableName, query = ""] = path.split("?", 2);
  const table = name(tableName);
  const search = [...new URLSearchParams(query)];
  const filters = search.filter(([key]) => key !== "select" && key !== "limit");
  const select = search.find(([key]) => key === "select")?.[1];
  const limit = search.find(([key]) => key === "limit")?.[1];
  if (method === "POST") return insert(table, (Array.isArray(body) ? body : [body]) as Row[]);
  const params: unknown[] = [];
  if (method === "PATCH") {
    const changes = Object.entries(body as Row).map(([column, value]) => `${name(column)} = $${params.push(value)}`);
    const sql = `update public.${table} set ${changes.join(", ")}${where(filters, params)} returning *`;
    return (await db().query(sql, params)).rows;
  }
  if (method === "DELETE") {
    await db().query(`delete from public.${table}${where(filters, params)}`, params);
    return [];
  }
  const columns = select ? select.split(",").map(name).join(", ") : "*";
  const sql = `select ${columns} from public.${table}${where(filters, params)}${limit ? ` limit ${Number(limit)}` : ""}`;
  return (await db().query(sql, params)).rows;
}
