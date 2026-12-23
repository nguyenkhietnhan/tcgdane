import { describe, expect, it, vi } from "vitest";
import { getUsdVndRate } from "@/lib/fx/rate";

const stored: Record<string, number> = {};

/** Answers the two queries `getUsdVndRate` makes. */
vi.mock("@/lib/db", () => ({
  readAsVisitor: async (read: (query: (text: string, values: string[]) => Promise<unknown[]>) => unknown) =>
    read(async (text, [date]) => {
      const earlier = text.includes("rate_date <=");
      const dates = Object.keys(stored)
        .filter((d) => (earlier ? d <= date : d > date))
        .sort();
      if (earlier) dates.reverse();
      return dates.slice(0, 1).map((d) => ({ usd_vnd: stored[d] }));
    }),
}));

const rates = { "2026-01-05": 26000, "2026-01-08": 26300 };
const cases: [string, number][] = [
  ["2026-01-08", 26300],
  ["2026-01-07", 26000],
  ["2026-02-01", 26300],
  ["2020-01-01", 26000],
];

function rateOn(date: string, have: Record<string, number>) {
  for (const key of Object.keys(stored)) delete stored[key];
  Object.assign(stored, have);
  return getUsdVndRate(date);
}

describe("the rate (D19)", () => {
  it.each(cases)("on %s is %s", async (date, rate) => {
    expect(await rateOn(date, rates)).toBe(rate);
  });

  it("is null when nothing is stored", async () => {
    expect(await rateOn("2026-01-01", {})).toBeNull();
  });
});
