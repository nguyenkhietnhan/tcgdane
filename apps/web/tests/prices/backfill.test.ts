import { describe, expect, it, vi } from "vitest";
import { type Archive, type BackfillStore, daysBetween, runBackfill } from "../../src/lib/prices/backfill.ts";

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
