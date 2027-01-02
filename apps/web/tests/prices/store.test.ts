import { describe, expect, it } from "vitest";
import type { Query } from "../../src/lib/jobs-db.ts";
import { createPgStore } from "../../src/lib/prices/store.ts";

function storeWith(answer: (sql: string, values: unknown[]) => object[]) {
  const calls: { sql: string; values: unknown[] }[] = [];
  const query = (async (sql: string, values: unknown[] = []) => {
    calls.push({ sql, values });
    return answer(sql, values);
  }) as Query;
  return { store: createPgStore(query), calls };
}

describe("price store", () => {
  it("reads every English ungraded card variant, page by page", async () => {
    const pages: Record<number, object[]> = {
      0: [{ id: 4, finish: "Normal", tcgplayer_product_id: 9 }],
      4: [{ id: 7, finish: "Holofoil", tcgplayer_product_id: null }],
      7: [],
    };
    const { store, calls } = storeWith((_, values) => pages[values[0] as number]);
    expect(await store.listVariants()).toEqual([
      { id: 4, finish: "Normal", tcgplayerProductId: 9 },
      { id: 7, finish: "Holofoil", tcgplayerProductId: null },
    ]);
    expect(calls[0].sql).toContain("v.language = 'en' and v.grade_company is null and p.type = 'card'");
  });

  it("writes a batch through ingest_prices, with its source", async () => {
    const result = { added: 1, changed: 0, unchanged: 0, stale: 0 };
    const { store, calls } = storeWith(() => [{ result }]);
    expect(await store.writePrices("tcgcsv", "2026-12-16", [{ variantId: 4, priceUsd: 2.5 }])).toEqual(result);
    expect(calls[0].sql).toContain("public.ingest_prices");
    expect(calls[0].values).toEqual(["tcgcsv", "2026-12-16", JSON.stringify([{ variant_id: 4, price: 2.5 }])]);
  });

  it("records a run through record_price_run", async () => {
    const { store, calls } = storeWith(() => []);
    await store.recordRun("tcgcsv", "2026-12-16");
    expect(calls[0].sql).toContain("public.record_price_run");
    expect(calls[0].values).toEqual(["tcgcsv", "2026-12-16"]);
  });

  it("refuses an unexpected answer", async () => {
    const { store } = storeWith(() => [{ result: { added: 1 } }]);
    await expect(store.writePrices("tcgcsv", "2026-12-16", [])).rejects.toThrow("unexpected");
  });
});
