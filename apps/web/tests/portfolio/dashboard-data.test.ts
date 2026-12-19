import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { listDashboardHoldings } from "@/lib/portfolio/dashboard-data";

type Call = [string, ...unknown[]];
type Reply = { data: unknown[] | null; error: { code: string } | null };

/** A client whose reads are answered by `answer` from the table and the calls made on it. */
function client(answer: (table: string, calls: Call[]) => Reply) {
  return {
    from: (table: string) => {
      const calls: Call[] = [];
      const builder: unknown = new Proxy(
        {},
        {
          get: (_, name: string) =>
            name === "then"
              ? (resolve: (reply: Reply) => void) => resolve(answer(table, calls))
              : (...args: unknown[]) => {
                  calls.push([name, ...args]);
                  return builder;
                },
        },
      );
      return builder;
    },
  } as unknown as SupabaseClient;
}

const row = (variantId: number, checks: [string, string][], override: number | null = null) => ({
  quantity: 1,
  cost_usd: null,
  cost_vnd: null,
  cost_currency: null,
  override_usd: override,
  override_vnd: override === null ? null : override * 25_000,
  override_currency: override === null ? null : "USD",
  variant: { id: variantId, price_check: checks.map(([source, last_checked_on]) => ({ source, last_checked_on })) },
});

const arg = (calls: Call[], name: string) => calls.find((c) => c[0] === name);
const ok = (data: unknown[]): Reply => ({ data, error: null });

describe("listDashboardHoldings", () => {
  it("reads every page of holdings and price points, from the point before the window", async () => {
    const rows = [row(1, [["tcgcsv", "2026-12-19"]]), ...Array.from({ length: 1000 }, () => row(1, [["tcgcsv", "2026-12-19"]]))];
    const later = Array.from({ length: 1001 }, () => ({ variant_id: 1, effective_date: "2026-12-01", market_price_usd: "2" }));
    const holdings = await listDashboardHoldings(
      client((table, calls) => {
        const range = arg(calls, "range");
        const page = (all: unknown[]) => ok(all.slice(range![1] as number, (range![2] as number) + 1));
        if (table === "holding") return page(rows);
        if (table === "price_point") {
          expect(arg(calls, "gt")).toEqual(["gt", "effective_date", "2026-06-22"]);
          return page(later);
        }
        if (table === "variant") return ok([{ id: 1, price_point: [{ effective_date: "2026-01-01", market_price_usd: "1" }] }]);
        return ok(arg(calls, "gte") ? [{ data_date: "2026-12-19" }] : [{ data_date: "2026-01-01" }]);
      }),
    );
    expect(holdings).toHaveLength(1001);
    expect(holdings[0].price!.points).toHaveLength(1002);
    expect(holdings[0].price!.points[0]).toEqual({ date: "2026-01-01", usd: 1 });
    expect(holdings[0].price!.checked).toEqual({ since: "2026-01-01", dates: ["2026-12-19"] });
  });

  it("leaves out a price saved after the check date that was read", async () => {
    const [holding] = await listDashboardHoldings(
      client((table) => {
        if (table === "holding") return ok([row(1, [["tcgcsv", "2026-12-18"]])]);
        if (table === "variant") return ok([{ id: 1, price_point: [{ effective_date: "2026-01-01", market_price_usd: "1" }] }]);
        if (table === "price_point") return ok([{ variant_id: 1, effective_date: "2026-12-19", market_price_usd: "9" }]);
        return ok([]);
      }),
    );
    expect(holding.price!.points).toEqual([{ date: "2026-01-01", usd: 1 }]);
  });

  it("reads no price for a manual price or a variant never checked, and tolerates no run table", async () => {
    const asked: string[] = [];
    const holdings = await listDashboardHoldings(
      client((table) => {
        asked.push(table);
        if (table === "holding") return ok([row(1, [["tcgcsv", "2026-12-19"]], 5), row(2, [])]);
        return { data: null, error: { code: "PGRST205" } };
      }),
    );
    expect(asked).toEqual(["holding"]);
    expect(holdings.map((h) => h.price)).toEqual([null, null]);
    expect(holdings[0].override).toEqual({ usd: 5, vnd: 125_000, currency: "USD" });
  });

  it("draws without runs while the run table is missing, and fails on any other read error", async () => {
    const answer = (failing: string, code: string) => (table: string) => {
      if (table === failing) return { data: null, error: { code } };
      if (table === "holding") return ok([row(1, [["tcgcsv", "2026-12-19"]])]);
      if (table === "variant") return ok([{ id: 1, price_point: [{ effective_date: "2026-01-01", market_price_usd: "1" }] }]);
      return ok([]);
    };
    const [holding] = await listDashboardHoldings(client(answer("price_run", "PGRST205")));
    expect(holding.price!.checked).toBeUndefined();
    for (const table of ["holding", "variant", "price_point", "price_run"]) {
      await expect(listDashboardHoldings(client(answer(table, "500")))).rejects.toThrow("read failed");
    }
  });
});
