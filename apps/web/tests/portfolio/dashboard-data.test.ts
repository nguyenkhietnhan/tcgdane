import { describe, expect, it } from "vitest";
import type { Query } from "@/lib/db";
import { listDashboardHoldings } from "@/lib/portfolio/dashboard-data";

type Read = "holding" | "before" | "after" | "first run" | "runs";

const kind = (sql: string): Read => {
  if (sql.includes("from public.holding")) return "holding";
  if (sql.includes("effective_date <= $3")) return "before";
  if (sql.includes("effective_date > $3")) return "after";
  return sql.includes("limit 1") ? "first run" : "runs";
};

/** A connection whose reads are answered by `answer` from what is read and the values sent. */
const client = (answer: (read: Read, values: unknown[]) => object[]) =>
  (async (sql: string, values: unknown[] = []) => answer(kind(sql), values)) as Query;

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

const point = (effective_date: string, market_price_usd: number) => ({ variant_id: 1, effective_date, market_price_usd });

describe("listDashboardHoldings", () => {
  it("reads the point before the window, every later one and the runs", async () => {
    const holdings = await listDashboardHoldings(
      client((read, values) => {
        if (read === "holding") return [row(1, [["tcgcsv", "2026-12-19"]])];
        if (read === "before") return [point("2026-01-01", 1)];
        if (read === "after") {
          expect(values).toEqual(["tcgcsv", [1], "2026-06-22"]);
          return [point("2026-12-01", 2)];
        }
        return read === "runs" ? [{ data_date: "2026-12-19" }] : [{ data_date: "2026-01-01" }];
      }),
    );
    expect(holdings[0].price!.points).toEqual([
      { date: "2026-01-01", usd: 1 },
      { date: "2026-12-01", usd: 2 },
    ]);
    expect(holdings[0].price!.checked).toEqual({ since: "2026-01-01", dates: ["2026-12-19"] });
  });

  it("leaves out a price saved after the check date that was read", async () => {
    const [holding] = await listDashboardHoldings(
      client((read) => {
        if (read === "holding") return [row(1, [["tcgcsv", "2026-12-18"]])];
        if (read === "before") return [point("2026-01-01", 1)];
        return read === "after" ? [point("2026-12-19", 9)] : [];
      }),
    );
    expect(holding.price!.points).toEqual([{ date: "2026-01-01", usd: 1 }]);
    expect(holding.price!.checked).toBeUndefined();
  });

  it("reads no price for a manual price or a variant never checked", async () => {
    const asked: Read[] = [];
    const holdings = await listDashboardHoldings(
      client((read) => {
        asked.push(read);
        return [row(1, [["tcgcsv", "2026-12-19"]], 5), row(2, [])];
      }),
    );
    expect(asked).toEqual(["holding"]);
    expect(holdings.map((h) => h.price)).toEqual([null, null]);
    expect(holdings[0].override).toEqual({ usd: 5, vnd: 125_000, currency: "USD" });
  });

  it("fails when any read fails, so no total is silently short", async () => {
    for (const failing of ["holding", "before", "after", "first run"] as Read[]) {
      const read = client((what) => {
        if (what === failing) throw new Error("read failed");
        return what === "holding" ? [row(1, [["tcgcsv", "2026-12-19"]])] : [];
      });
      await expect(listDashboardHoldings(read)).rejects.toThrow("read failed");
    }
  });
});
