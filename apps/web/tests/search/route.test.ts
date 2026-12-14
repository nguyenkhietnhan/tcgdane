import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpc, captureException } = vi.hoisted(() => ({ rpc: vi.fn(), captureException: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc }) }));
vi.mock("@sentry/nextjs", () => ({ captureException }));

import { GET } from "@/app/api/search/route";

const call = (q?: string) =>
  GET(new NextRequest(`http://localhost/api/search${q === undefined ? "" : `?q=${encodeURIComponent(q)}`}`));

beforeEach(() => {
  rpc.mockReset();
  captureException.mockReset();
});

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
        { id: 1, name: "Pikachu", number: "025", rarity: null, imageUrl: null, setName: "Base", setCode: "base1" },
      ],
    });
  });

  it("returns 500 and reports the error when the database fails", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("boom") });
    const response = await call("pikachu");
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "search_failed" });
    expect(captureException).toHaveBeenCalledOnce();
  });
});
