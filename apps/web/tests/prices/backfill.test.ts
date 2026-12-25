import { describe, expect, it, vi } from "vitest";
import {
  type Archive,
  type BackfillStore,
  type DayPrice,
  daysBetween,
  rebuildVariant,
  runBackfill,
} from "../../src/lib/prices/backfill.ts";
import { parseBackfillArgs } from "../../src/lib/prices/cli.ts";

const row = (productId: number, price: number) => ({ productId, finish: "Normal", marketPriceUsd: price });

function fakes(archive: Partial<Archive> = {}) {
  const written: [string, number][] = [];
  const store: BackfillStore = {
    listVariants: async () => [{ id: 7, finish: "Normal", tcgplayerProductId: 100 }],
    writeDay: async (source, date, prices) => {
      expect(source).toBe("tcgcsv");
      written.push([date, prices.length]);
      return prices.length;
    },
    rebuild: async () => 0,
  };
  const full: Archive = { fetch: async () => "downloaded", read: async () => [row(100, 2), row(999, 1)], ...archive };
  return { store, archive: full, written };
}

describe("runBackfill", () => {
  const dates = daysBetween("2024-02-28", "2024-03-03");

  it("lists every day, both ends included", () => {
    expect(dates).toEqual(["2024-02-28", "2024-02-29", "2024-03-01", "2024-03-02", "2024-03-03"]);
  });

  it("writes each day in order, with only the catalog's variants", async () => {
    const { store, archive, written } = fakes();
    const summary = await runBackfill({ dates, store, archive });
    expect(written).toEqual(dates.map((date) => [date, 1]));
    expect(summary).toMatchObject({ processed: 5, downloaded: 5, added: 5, missing: 0, failures: [], stopped: false });
  });

  it("skips a day with no archive without failing", async () => {
    const { store, archive, written } = fakes({
      fetch: async (date) => (date === "2024-03-01" ? "missing" : "held"),
    });
    const summary = await runBackfill({ dates, store, archive });
    expect(summary).toMatchObject({ processed: 4, downloaded: 0, missing: 1, failures: [] });
    expect(written.map(([date]) => date)).not.toContain("2024-03-01");
  });

  it("writes nothing for a day that cannot be read and goes on", async () => {
    const { store, archive, written } = fakes({
      read: async (date) => {
        if (date === "2024-02-29") throw new Error("bad file");
        return [row(100, 2)];
      },
    });
    const summary = await runBackfill({ dates, store, archive });
    expect(summary.failures).toEqual([{ date: "2024-02-29", reason: "bad file" }]);
    expect(summary.stopped).toBe(false);
    expect(written).toHaveLength(4);
  });

  it("stops after three failures in a row", async () => {
    const fetch = vi.fn(async () => {
      throw new Error("HTTP 429");
    });
    const { store, archive } = fakes({ fetch });
    const summary = await runBackfill({ dates, store, archive });
    expect(summary.stopped).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("does not count failures with a missing day between them as in a row", async () => {
    const { store, archive } = fakes({
      fetch: async (date) => (["2024-02-29", "2024-03-02"].includes(date) ? "missing" : "held"),
      read: async () => {
        throw new Error("bad file");
      },
    });
    const summary = await runBackfill({ dates, store, archive });
    expect(summary).toMatchObject({ stopped: false, missing: 2 });
    expect(summary.failures).toHaveLength(3);
  });

  it("refuses an empty catalog before asking the source", async () => {
    const fetch = vi.fn();
    const { archive, store } = fakes({ fetch });
    await expect(runBackfill({ dates, archive, store: { ...store, listVariants: async () => [] } })).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("rebuildVariant", () => {
  const dates = daysBetween("2024-02-28", "2024-03-02");

  function rebuild(archive: Partial<Archive> = {}, variantId = 7, productId: number | null = 100) {
    const parts = fakes(archive);
    const fetch = vi.spyOn(parts.archive, "fetch");
    const write = vi.fn(async (_source: string, _id: number, prices: DayPrice[]) => prices.length);
    const store: BackfillStore = {
      ...parts.store,
      listVariants: async () => [
        { id: 7, finish: "Normal", tcgplayerProductId: productId },
        { id: 8, finish: "Normal", tcgplayerProductId: 999 },
      ],
      rebuild: write,
    };
    return { fetch, write, run: () => rebuildVariant({ variantId, dates, archive: parts.archive, store }) };
  }

  it("writes the one variant's priced days, once, after reading them all", async () => {
    const { write, run } = rebuild({ fetch: async (date) => (date === "2024-02-29" ? "missing" : "held") });
    const summary = await run();
    expect(write).toHaveBeenCalledExactlyOnceWith("tcgcsv", 7, [
      { date: "2024-02-28", priceUsd: 2 },
      { date: "2024-03-01", priceUsd: 2 },
      { date: "2024-03-02", priceUsd: 2 },
    ]);
    expect(summary).toMatchObject({ processed: 3, missing: 1, pricedDays: 3, points: 3 });
  });

  it("removes the history when the product has no price on any day", async () => {
    const { write, run } = rebuild({ read: async () => [row(999, 1)] });
    await expect(run()).resolves.toMatchObject({ pricedDays: 0 });
    expect(write).toHaveBeenCalledWith("tcgcsv", 7, []);
  });

  it("changes nothing when a day cannot be read", async () => {
    const { write, run } = rebuild({
      read: async (date) => {
        if (date === "2024-03-01") throw new Error("bad file");
        return [row(100, 2)];
      },
    });
    await expect(run()).rejects.toThrow("2024-03-01: bad file. Nothing was changed.");
    expect(write).not.toHaveBeenCalled();
  });

  it("changes nothing when no day has an archive", async () => {
    const { write, run } = rebuild({ fetch: async () => "missing" });
    await expect(run()).rejects.toThrow("no day has an archive");
    expect(write).not.toHaveBeenCalled();
  });

  it.each([
    ["an unknown variant", 9, 100],
    ["a variant with no product ID", 7, null],
  ])("refuses %s before asking the source", async (_name, variantId, productId) => {
    const { fetch, write, run } = rebuild({}, variantId, productId);
    await expect(run()).rejects.toThrow(`variant ${variantId}`);
    expect(fetch).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });
});

describe("parseBackfillArgs", () => {
  const today = "2026-12-26";

  it("reads no argument, an end day or a variant", () => {
    expect(parseBackfillArgs([], today)).toEqual({ to: today, variantId: null });
    expect(parseBackfillArgs(["--to=2026-01-02"], today)).toEqual({ to: "2026-01-02", variantId: null });
    expect(parseBackfillArgs(["--variant=12"], today)).toEqual({ to: today, variantId: 12 });
  });

  it.each([
    [["--variant=abc"]],
    [["--variant=0"]],
    [["--variant=1", "--to=2026-01-01"]],
    [["--to=2026-13-01"]],
    [["--all"]],
  ])("refuses %j", (args) => {
    expect(parseBackfillArgs(args, today)).toBeNull();
  });
});
