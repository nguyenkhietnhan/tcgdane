import { describe, expect, it } from "vitest";
import { runIngest } from "../../src/lib/prices/ingest.ts";
import type { VariantToPrice } from "../../src/lib/prices/match.ts";
import type { PriceRow, PriceSource } from "../../src/lib/prices/source.ts";
import type { PriceStore } from "../../src/lib/prices/store.ts";

const variants: VariantToPrice[] = [
  { id: 1, finish: "Normal", tcgplayerProductId: 10 },
  { id: 2, finish: "Normal", tcgplayerProductId: 20 },
  { id: 3, finish: "Normal", tcgplayerProductId: null },
];

const rows: Record<number, PriceRow[]> = {
  1: [{ productId: 10, finish: "Normal", marketPriceUsd: 1 }],
  2: [
    { productId: 20, finish: "Normal", marketPriceUsd: 2 },
    { productId: 99, finish: "Normal", marketPriceUsd: 3 },
  ],
};

function fakeSource(overrides: Partial<PriceSource> = {}): PriceSource {
  return {
    name: "fake",
    dataDate: async () => "2026-12-16",
    listGroups: async () => [
      { id: 1, name: "One" },
      { id: 2, name: "Two" },
    ],
    getPrices: async (id) => rows[id],
    ...overrides,
  };
}

function fakeStore(overrides: Partial<PriceStore> = {}) {
  const writes: { source: string; date: string; ids: number[] }[] = [];
  const recorded: string[] = [];
  const store: PriceStore = {
    recordRun: async (source, date) => {
      recorded.push(`${source} ${date}`);
    },
    listVariants: async () => variants,
    writePrices: async (source, date, prices) => {
      writes.push({ source, date, ids: prices.map((price) => price.variantId) });
      return { added: prices.length, changed: 0, unchanged: 0, stale: 0 };
    },
    ...overrides,
  };
  return { store, writes, recorded };
}

const down = (message: string) => async () => {
  throw new Error(message);
};

describe("runIngest", () => {
  it("writes the matched prices under the source's name and data date", async () => {
    const { store, writes } = fakeStore();
    const summary = await runIngest({ source: fakeSource(), store });
    expect(writes).toEqual([{ source: "fake", date: "2026-12-16", ids: [1, 2] }]);
    expect(summary).toMatchObject({ dataDate: "2026-12-16", priced: 2, added: 2, failures: [] });
    expect(summary.skipped.noProductId).toBe(1);
  });

  it("works the same with a second source", async () => {
    const { store, writes } = fakeStore();
    await runIngest({ source: fakeSource({ name: "another" }), store });
    expect(writes[0].source).toBe("another");
  });

  it("writes nothing and fails when the source is down", async () => {
    const { store, writes } = fakeStore();
    const source = fakeSource({ dataDate: down("HTTP 503") });
    const summary = await runIngest({ source, store });
    expect(writes).toEqual([]);
    expect(summary.failures).toEqual([{ what: "reading the source", reason: "HTTP 503" }]);
  });

  it("saves the other groups when one fails, and names it", async () => {
    const { store, writes } = fakeStore();
    const source = fakeSource({
      getPrices: async (id) => {
        if (id === 1) throw new Error("HTTP 500");
        return rows[id];
      },
    });
    const summary = await runIngest({ source, store });
    expect(writes[0].ids).toEqual([2]);
    expect(summary.failures).toEqual([{ what: "group 1 One", reason: "HTTP 500" }]);
  });

  it("goes on after a failed write batch", async () => {
    let calls = 0;
    const { store } = fakeStore({
      writePrices: async (_source, _date, prices) => {
        if (++calls === 1) throw new Error("timeout");
        return { added: prices.length, changed: 0, unchanged: 0, stale: 0 };
      },
    });
    const summary = await runIngest({ source: fakeSource(), store, batchSize: 1 });
    expect(summary.priced).toBe(1);
    expect(summary.failures).toEqual([{ what: "writing prices 1 to 1", reason: "timeout" }]);
  });

  it("does not call the source when the variants cannot be read", async () => {
    const { store } = fakeStore({ listVariants: down("no connection") });
    const source = fakeSource({ dataDate: down("must not be called") });
    const summary = await runIngest({ source, store });
    expect(summary.failures).toEqual([{ what: "reading the variants", reason: "no connection" }]);
  });

  it("fails on an empty catalog", async () => {
    const { store } = fakeStore({ listVariants: async () => [] });
    const summary = await runIngest({ source: fakeSource(), store });
    expect(summary.failures).toHaveLength(1);
  });

  it("fails when no variant was priced", async () => {
    const { store } = fakeStore();
    const summary = await runIngest({ source: fakeSource({ getPrices: async () => [] }), store });
    expect(summary.failures).toEqual([{ what: "run", reason: "no variant was priced" }]);
  });

  it("counts variants with older data as skipped, not priced", async () => {
    const { store } = fakeStore({
      writePrices: async () => ({ added: 0, changed: 0, unchanged: 1, stale: 1 }),
    });
    const summary = await runIngest({ source: fakeSource(), store });
    expect(summary).toMatchObject({ priced: 1, failures: [] });
    expect(summary.skipped.olderData).toBe(1);
  });

  it("writes nothing when the source publishes during the run", async () => {
    const dates = ["2026-12-16", "2026-12-17"];
    const { store, writes } = fakeStore();
    const source = fakeSource({ dataDate: async () => dates.shift()! });
    const summary = await runIngest({ source, store });
    expect(writes).toEqual([]);
    expect(summary.failures).toEqual([
      {
        what: "checking the data date again",
        reason: "the data date changed from 2026-12-16 to 2026-12-17; nothing written, run again",
      },
    ]);
  });

  it("records the data date once after a run with no failure", async () => {
    const { store, recorded } = fakeStore();
    await runIngest({ source: fakeSource(), store, batchSize: 1 });
    expect(recorded).toEqual(["fake 2026-12-16"]);
  });

  it("records nothing after any failure", async () => {
    const changing = ["2026-12-16", "2026-12-17"];
    const sources: PriceSource[] = [
      fakeSource({
        getPrices: async (id) => {
          if (id === 1) throw new Error("HTTP 500");
          return rows[id];
        },
      }),
      fakeSource({ dataDate: async () => changing.shift()! }),
      fakeSource({ getPrices: async () => [] }),
    ];
    for (const source of sources) {
      const { store, recorded } = fakeStore();
      await runIngest({ source, store });
      expect(recorded).toEqual([]);
    }

    const batch = fakeStore({ writePrices: down("timeout") });
    await runIngest({ source: fakeSource(), store: batch.store });
    expect(batch.recorded).toEqual([]);

    let time = 0;
    const late = fakeStore();
    const slow = fakeSource({
      getPrices: async (id) => {
        time += 1000;
        return rows[id];
      },
    });
    await runIngest({ source: slow, store: late.store, fetchBudgetMs: 1000, now: () => time });
    expect(late.recorded).toEqual([]);
  });

  it("reports a date that cannot be recorded, keeping the prices", async () => {
    const { store, writes } = fakeStore({ recordRun: down("permission denied") });
    const summary = await runIngest({ source: fakeSource(), store });
    expect(writes).toHaveLength(1);
    expect(summary.failures).toEqual([{ what: "recording the run", reason: "permission denied" }]);
  });

  it("stops asking for groups when out of time, and writes what it has", async () => {
    let time = 0;
    const { store, writes } = fakeStore();
    const source = fakeSource({
      getPrices: async (id) => {
        time += 1000;
        return rows[id];
      },
    });
    const summary = await runIngest({ source, store, fetchBudgetMs: 1000, now: () => time });
    expect(writes[0].ids).toEqual([1]);
    expect(summary.groupsNotLoaded).toBe(1);
    expect(summary.failures).toEqual([
      { what: "reading the source", reason: "out of time: 1 of 2 groups not asked for" },
    ]);
  });
});
