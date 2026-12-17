import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { listPortfolios, type PortfolioRow, toPortfolios } from "@/lib/portfolio/list";

const row = (id: string, name: string, extra: Partial<PortfolioRow> = {}): PortfolioRow => ({
  id,
  name,
  created_at: "2026-01-01",
  holding: [{ count: 0 }],
  ...extra,
});

describe("toPortfolios", () => {
  it("puts the marked default first and counts holdings", () => {
    const result = toPortfolios([
      row("1", "Main", { is_default: false }),
      row("2", "Vault", { is_default: true, holding: [{ count: 3 }] }),
    ]);
    expect(result.map((p) => [p.name, p.isDefault, p.holdings])).toEqual([
      ["Vault", true, 3],
      ["Main", false, 0],
    ]);
  });

  it("without the column, takes the oldest Main, else the oldest", () => {
    const withMain = toPortfolios([row("1", "Binder"), row("2", "Main"), row("3", "Main")]);
    expect(withMain.filter((p) => p.isDefault).map((p) => p.id)).toEqual(["2"]);
    const without = toPortfolios([row("1", "Binder"), row("2", "Vault")]);
    expect(without.filter((p) => p.isDefault).map((p) => p.id)).toEqual(["1"]);
  });

  it("handles an account with none", () => {
    expect(toPortfolios([])).toEqual([]);
  });
});

/** A client whose portfolio reads return the given pages in turn. */
function client(pages: { data: PortfolioRow[] | null; error: { code: string } | null }[]) {
  const range = vi.fn(async () => pages.shift()!);
  const query = { select: () => query, order: () => query, range };
  return { supabase: { from: () => query } as unknown as SupabaseClient, range };
}

describe("listPortfolios", () => {
  it("reads past the 1,000-row limit, so none is left out", async () => {
    const first = Array.from({ length: 1000 }, (_, i) => row(`a${i}`, `P${i}`));
    const { supabase, range } = client([
      { data: first, error: null },
      { data: [row("last", "Last")], error: null },
    ]);
    expect(await listPortfolios(supabase)).toHaveLength(1001);
    expect(range.mock.calls).toEqual([
      [0, 999],
      [1000, 1999],
    ]);
  });

  it("throws on a failed read instead of returning an empty list", async () => {
    const { supabase } = client([{ data: null, error: { code: "08006" } }]);
    await expect(listPortfolios(supabase)).rejects.toThrow("portfolio read failed");
  });
});
