import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, captureException, loadRowPrices, getCurrency, getUsdVndRate } = vi.hoisted(() => ({
  rpc: vi.fn(),
  captureException: vi.fn(),
  loadRowPrices: vi.fn(),
  getCurrency: vi.fn(),
  getUsdVndRate: vi.fn(),
}));
vi.mock("@/lib/search/row-prices", () => ({ loadRowPrices }));
vi.mock("@/lib/currency-server", () => ({ getCurrency }));
vi.mock("@/lib/fx/rate", () => ({ getUsdVndRate }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));
vi.mock("@sentry/nextjs", () => ({ captureException }));

import { GET } from "@/app/api/search/route";

const call = (q?: string) =>
  GET(new NextRequest(`http://localhost/api/search${q === undefined ? "" : `?q=${encodeURIComponent(q)}`}`));

beforeEach(() => {
  rpc.mockReset();
  captureException.mockReset();
  loadRowPrices.mockReset().mockResolvedValue(new Map());
  getCurrency.mockReset().mockResolvedValue("USD");
  getUsdVndRate.mockReset();
});

const pikachu = { id: 1, name: "Pikachu", number: "025", rarity: null, image_url: null, set_name: "Base", set_code: "base1" };
const price = { finish: "Normal", usd: 12.5, previousUsd: 10 };

describe("GET /api/search", () => {
  it("answers an empty list under 2 characters without asking the database", async () => {
    const response = await call("p");
    expect(await response.json()).toEqual({ results: [] });
    expect(rpc).not.toHaveBeenCalled();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("answers an empty list when q is missing", async () => {
    expect(await (await call()).json()).toEqual({ results: [] });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("returns cards in the contract's shape, with the cleaned query", async () => {
    rpc.mockResolvedValue({
      data: [
        { id: 1, name: "Pikachu", number: "025", rarity: null, image_url: null, set_name: "Base", set_code: "base1" },
      ],
      error: null,
    });
    const response = await call("  pika   chu ");
    expect(rpc).toHaveBeenCalledWith("search_cards", { q: "pika chu", max_results: 20 });
    expect(await response.json()).toEqual({
      results: [
        { id: 1, name: "Pikachu", number: "025", rarity: null, imageUrl: null, setName: "Base", setCode: "base1", price: null },
      ],
      currency: "USD",
      vndRate: null,
    });
    expect(getUsdVndRate).not.toHaveBeenCalled();
  });

  it("adds each card's price, and the rate when VND is chosen", async () => {
    rpc.mockResolvedValue({ data: [pikachu], error: null });
    loadRowPrices.mockResolvedValue(new Map([[1, price]]));
    getCurrency.mockResolvedValue("VND");
    getUsdVndRate.mockResolvedValue(25000);
    const body = await (await call("pikachu")).json();
    expect(loadRowPrices).toHaveBeenCalledWith(expect.anything(), [1]);
    expect(body.results[0].price).toEqual(price);
    expect(body).toMatchObject({ currency: "VND", vndRate: 25000 });
  });

  it("still answers when prices or the rate cannot be read, and reports both without the query", async () => {
    rpc.mockResolvedValue({ data: [pikachu], error: null });
    loadRowPrices.mockRejectedValue({ message: "boom" });
    getCurrency.mockResolvedValue("VND");
    getUsdVndRate.mockRejectedValue(new Error("no rates"));
    const response = await call("pikachu");
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.results[0].price).toBeNull();
    expect(body.vndRate).toBeNull();
    expect(captureException).toHaveBeenCalledTimes(2);
    expect(String(captureException.mock.calls.map((c) => c[0].message))).not.toContain("pikachu");
  });

  it("returns 500 and reports the error when the database fails", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("boom") });
    const response = await call("pikachu");
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "search_failed" });
    expect(captureException).toHaveBeenCalledOnce();
  });
});
