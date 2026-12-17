import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { getUsdVndRate } from "@/lib/fx/rate";

/** A database that answers the two queries `getUsdVndRate` makes. */
function client(rates: Record<string, number>) {
  return createClient("http://db.test", "key", {
    global: {
      fetch: async (input) => {
        const params = new URL(String(input)).searchParams;
        const [op, date] = (params.get("rate_date") ?? "").split(".");
        const dates = Object.keys(rates)
          .filter((d) => (op === "lte" ? d <= date : d > date))
          .sort();
        if (params.get("order") === "rate_date.desc") dates.reverse();
        return Response.json(dates.slice(0, 1).map((d) => ({ usd_vnd: rates[d] })));
      },
    },
  });
}

const rates = { "2026-01-05": 26000, "2026-01-08": 26300 };

describe("getUsdVndRate (D19)", () => {
  it.each([
    ["2026-01-08", 26300],
    ["2026-01-07", 26000],
    ["2026-02-01", 26300],
    ["2020-01-01", 26000],
  ])("on %s is %s", async (date, rate) => {
    expect(await getUsdVndRate(client(rates), date)).toBe(rate);
  });

  it("is null when nothing is stored", async () => {
    expect(await getUsdVndRate(client({}), "2026-01-01")).toBeNull();
  });
});
