import { describe, expect, it, vi } from "vitest";
import { createCurrencyApiSource } from "@/lib/fx/currency-api";
import { FIRST_RATE_DATE, MAX_FAILURES_IN_A_ROW, runFxIngest } from "@/lib/fx/ingest";
import type { FxSource } from "@/lib/fx/source";
import type { FxRate } from "@/lib/fx/store";

function setup(latest: string, rates: Record<string, number | null | Error>, known: string[] = []) {
  const stored: FxRate[] = [];
  const rateOn = vi.fn(async (date: string) => {
    const rate = date in rates ? rates[date] : 25000;
    if (rate instanceof Error) throw rate;
    return rate;
  });
  const source: FxSource = { name: "fake", latestDate: async () => latest, rateOn };
  const store = {
    listDates: async () => known,
    insertRates: async (batch: FxRate[]) => void stored.push(...batch),
  };
  return { source, store, stored, rateOn };
}

describe("runFxIngest", () => {
  it("fills every day from the first one on an empty store", async () => {
    const { source, store, stored } = setup("2024-03-08", {});
    const summary = await runFxIngest({ source, store });
    expect(stored.map((r) => r.date)).toEqual(["2024-03-08", "2024-03-07", FIRST_RATE_DATE]);
    expect(stored[2]).toEqual({ date: FIRST_RATE_DATE, usdVnd: 25000, source: "fake" });
    expect(summary).toMatchObject({ added: 3, stored: 3, skipped: 0, failures: [] });
  });

  it("asks only for missing days", async () => {
    const { source, store, rateOn } = setup("2024-03-08", {}, ["2024-03-06", "2024-03-08"]);
    const summary = await runFxIngest({ source, store });
    expect(rateOn.mock.calls).toEqual([["2024-03-07"]]);
    expect(summary).toMatchObject({ added: 1, stored: 3 });
  });

  it("skips a day the source does not have", async () => {
    const { source, store, stored } = setup("2024-03-07", { "2024-03-06": null });
    const summary = await runFxIngest({ source, store });
    expect(stored.map((r) => r.date)).toEqual(["2024-03-07"]);
    expect(summary).toMatchObject({ skipped: 1, failures: [] });
  });

  it("records a failed day and still stores the others", async () => {
    const { source, store, stored } = setup("2024-03-08", { "2024-03-07": new Error("bad") });
    const summary = await runFxIngest({ source, store });
    expect(stored.map((r) => r.date)).toEqual(["2024-03-08", "2024-03-06"]);
    expect(summary.failures).toEqual([{ what: "2024-03-07", reason: "bad" }]);
  });

  it("never stores an implausible rate and leaves stored days alone", async () => {
    const asked: string[] = [];
    const source = createCurrencyApiSource({
      sleep: async () => {},
      minGapMs: 0,
      fetchFn: async (url) => {
        const date = /(latest|\d{4}-\d{2}-\d{2})/.exec(String(url))![1];
        asked.push(date);
        const day = date === "latest" ? "2024-03-09" : date;
        const vnd = day === "2024-03-08" ? 2.6 : 25000;
        return new Response(JSON.stringify({ date: day, usd: { vnd } }));
      },
    });
    const { store, stored } = setup("2024-03-09", {}, ["2024-03-07"]);
    const summary = await runFxIngest({ source, store });
    expect(stored.map((r) => r.date)).toEqual(["2024-03-09", FIRST_RATE_DATE]);
    expect(asked).not.toContain("2024-03-07");
    expect(summary.failures).toEqual([
      { what: "2024-03-08", reason: "2024-03-08: rate 2.6 outside 20000-35000" },
    ]);
  });

  it("stores new days before old ones that keep failing", async () => {
    const bad = Object.fromEntries(
      ["06", "07", "08", "09", "10"].map((day) => [`2024-03-${day}`, new Error("bad")]),
    );
    const { source, store, stored } = setup("2024-03-12", bad);
    await runFxIngest({ source, store });
    expect(stored.map((r) => r.date)).toEqual(["2024-03-12", "2024-03-11"]);
  });

  it("counts only failures that are next to each other", async () => {
    const bad = ["07", "09", "11", "13", "15"];
    const known = ["08", "10", "12", "14"].map((day) => `2024-03-${day}`);
    const { source, store, stored } = setup(
      "2024-03-15",
      Object.fromEntries(bad.map((day) => [`2024-03-${day}`, new Error("bad")])),
      known,
    );
    await runFxIngest({ source, store });
    expect(stored.map((r) => r.date)).toEqual([FIRST_RATE_DATE]);
  });

  it("stops when the source keeps failing", async () => {
    const { source, store, rateOn, stored } = setup("2025-01-01", {});
    rateOn.mockRejectedValue(new Error("down"));
    const summary = await runFxIngest({ source, store });
    expect(summary.failures).toHaveLength(MAX_FAILURES_IN_A_ROW);
    expect(stored).toEqual([]);
  });
});
