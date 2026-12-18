import { describe, expect, it } from "vitest";
import { createSupabaseStore } from "../../src/lib/prices/store.ts";

function storeWith(answer: (url: URL) => unknown) {
  const calls: { url: URL; body: unknown }[] = [];
  const fetchFn = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : null });
    return Response.json(answer(url));
  }) as typeof fetch;
  return { store: createSupabaseStore("http://db.test", "key", fetchFn), calls };
}

describe("price store", () => {
  it("reads every English ungraded card variant, page by page", async () => {
    const pages: Record<string, unknown[]> = {
      "gt.0": [{ id: 4, finish: "Normal", tcgplayer_product_id: 9 }],
      "gt.4": [{ id: 7, finish: "Holofoil", tcgplayer_product_id: null }],
      "gt.7": [],
    };
    const { store, calls } = storeWith((url) => pages[url.searchParams.get("id")!]);
    expect(await store.listVariants()).toEqual([
      { id: 4, finish: "Normal", tcgplayerProductId: 9 },
      { id: 7, finish: "Holofoil", tcgplayerProductId: null },
    ]);
    const query = calls[0].url.searchParams;
    expect(query.get("language")).toBe("eq.en");
    expect(query.get("grade_company")).toBe("is.null");
    expect(query.get("product.type")).toBe("eq.card");
  });

  it("writes a batch through ingest_prices", async () => {
    const result = { added: 1, changed: 0, unchanged: 0, stale: 0 };
    const { store, calls } = storeWith(() => result);
    const prices = [{ variantId: 4, priceUsd: 2.5 }];
    expect(await store.writePrices("tcgcsv", "2026-12-16", prices)).toEqual(result);
    expect(calls[0].url.pathname).toBe("/rest/v1/rpc/ingest_prices");
    expect(calls[0].body).toEqual({
      p_source: "tcgcsv",
      p_date: "2026-12-16",
      p_prices: [{ variant_id: 4, price: 2.5 }],
    });
  });

  it("records a run through record_price_run", async () => {
    const { store, calls } = storeWith(() => null);
    await store.recordRun("tcgcsv", "2026-12-16");
    expect(calls[0].url.pathname).toBe("/rest/v1/rpc/record_price_run");
    expect(calls[0].body).toEqual({ p_source: "tcgcsv", p_date: "2026-12-16" });
  });

  it("goes on only when the database has no such function yet", async () => {
    const failing = (code: string) =>
      createSupabaseStore("http://db.test", "key", (async () =>
        Response.json({ code, message: "nope" }, { status: 404 })) as typeof fetch);
    await expect(failing("PGRST202").recordRun("tcgcsv", "2026-12-16")).resolves.toBeUndefined();
    await expect(failing("42501").recordRun("tcgcsv", "2026-12-16")).rejects.toThrow("nope");
  });

  it("refuses an unexpected answer", async () => {
    const { store } = storeWith(() => ({ added: 1 }));
    await expect(store.writePrices("tcgcsv", "2026-12-16", [])).rejects.toThrow("unexpected");
  });
});
