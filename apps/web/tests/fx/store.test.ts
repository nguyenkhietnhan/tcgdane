import { describe, expect, it } from "vitest";
import { createPgFxStore } from "../../src/lib/fx/store.ts";
import type { Query } from "../../src/lib/jobs-db.ts";

describe("rate store", () => {
  it("lists the dates and adds rates without changing stored ones", async () => {
    const calls: { sql: string; values?: unknown[] }[] = [];
    const query = (async (sql: string, values?: unknown[]) => {
      calls.push({ sql, values });
      return sql.startsWith("select") ? [{ rate_date: "2026-12-16" }] : [];
    }) as Query;
    const store = createPgFxStore(query);

    expect(await store.listDates()).toEqual(["2026-12-16"]);
    await store.insertRates([{ date: "2026-12-17", usdVnd: 25000, source: "currency-api" }]);
    expect(calls[1].sql).toContain("on conflict (rate_date) do nothing");
    expect(calls[1].values).toEqual([JSON.stringify([{ rate_date: "2026-12-17", usd_vnd: 25000, source: "currency-api" }])]);
  });
});
