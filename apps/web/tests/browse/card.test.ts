import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCard, mapCard, parseCardId } from "@/lib/browse/card";
import { createClient } from "@/lib/supabase/server";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

describe("parseCardId", () => {
  it("accepts plain positive whole numbers", () => {
    expect(parseCardId("1")).toBe(1);
    expect(parseCardId("12345")).toBe(12345);
  });
  it.each(["0", "-1", "1.5", "abc", "01", "1e3", "0x10", "", "1234567890123456"])("rejects %s", (value) => {
    expect(parseCardId(value)).toBeNull();
  });
});

describe("mapCard", () => {
  const base = { id: 5, name: "Pikachu", number: "25", rarity: "Common", image_url: "https://example.com/p.png" };

  it("maps the set and sorts variants by finish then language", () => {
    const card = mapCard({
      ...base,
      card_set: { code: "base1", name: "Base Set", game: { slug: "pokemon" } },
      variant: [
        { id: 2, finish: "Reverse Holofoil", language: "en", grade_company: null, grade_value: null },
        { id: 1, finish: "Normal", language: "en", grade_company: null, grade_value: null },
        { id: 3, finish: "Normal", language: "de", grade_company: null, grade_value: null },
      ],
    });
    expect(card?.set).toEqual({ gameSlug: "pokemon", code: "base1", name: "Base Set" });
    expect(card?.variants.map((v) => v.id)).toEqual([3, 1, 2]);
  });

  it("accepts the set as a one-item list and builds a grade label", () => {
    const card = mapCard({
      ...base,
      card_set: [{ code: "base1", name: "Base Set", game: [{ slug: "pokemon" }] }],
      variant: [{ id: 1, finish: "Holofoil", language: "en", grade_company: "PSA", grade_value: "9.5" }],
    });
    expect(card?.variants[0].grade).toBe("PSA 9.5");
  });

  it("attaches each variant's price from its checks and points", () => {
    const card = mapCard({
      ...base,
      card_set: { code: "base1", name: "Base Set", game: { slug: "pokemon" } },
      variant: [
        {
          id: 1, finish: "Normal", language: "en", grade_company: null, grade_value: null,
          price_check: [{ source: "tcgcsv", last_checked_on: "2026-12-16" }],
          price_point: [{ source: "tcgcsv", effective_date: "2026-12-01", market_price_usd: "1.25" }],
        },
      ],
    });
    expect(card?.variants[0].price).toEqual({ end: "2026-12-16", points: [{ date: "2026-12-01", usd: 1.25 }] });
  });

  it("gives no card when the set has no game", () => {
    expect(mapCard({ ...base, card_set: { code: "a", name: "A", game: null }, variant: [] })).toBeNull();
  });

  it("handles no variants and no set", () => {
    expect(mapCard({ ...base, card_set: { code: "a", name: "A", game: { slug: "g" } }, variant: null })?.variants).toEqual([]);
    expect(mapCard({ ...base, card_set: null, variant: [] })).toBeNull();
  });
});

describe("getCard and recorded price runs (SCRUM-86)", () => {
  const row = {
    id: 5, name: "Pikachu", number: "25", rarity: null, image_url: null,
    card_set: { code: "base1", name: "Base Set", game: { slug: "pokemon" } },
    variant: [
      {
        id: 1, finish: "Normal", language: "en", grade_company: null, grade_value: null,
        price_check: [{ source: "tcgcsv", last_checked_on: "2026-12-16" }],
        price_point: [{ source: "tcgcsv", effective_date: "2026-12-01", market_price_usd: "1.25" }],
      },
    ],
  };
  let runs: { data: unknown; error: unknown };

  beforeEach(() => {
    const product: Record<string, unknown> = { maybeSingle: async () => ({ data: row, error: null }) };
    for (const step of ["select", "eq", "order"]) product[step] = () => product;
    const priceRun = { select: () => priceRun, in: () => priceRun, order: async () => runs };
    vi.mocked(createClient).mockResolvedValue({
      from: (table: string) => (table === "price_run" ? priceRun : product),
    } as unknown as Awaited<ReturnType<typeof createClient>>);
  });

  it("attaches the recorded dates to the price", async () => {
    runs = { data: [{ source: "tcgcsv", data_date: "2026-12-15" }], error: null };
    expect((await getCard(5))?.variants[0].price?.checked).toEqual({ since: "2026-12-15", dates: ["2026-12-15"] });
  });

  it("shows the price as before while the table does not exist", async () => {
    runs = { data: null, error: { code: "PGRST205" } };
    expect((await getCard(5))?.variants[0].price).not.toHaveProperty("checked");
  });

  it("throws on any other read failure", async () => {
    runs = { data: null, error: { code: "42501" } };
    await expect(getCard(5)).rejects.toEqual({ code: "42501" });
  });
});
