import { describe, expect, it } from "vitest";
import type { Query } from "@/lib/db";
import { listPortfolios, type PortfolioRow, toPortfolios } from "@/lib/portfolio/list";

const row = (id: string, name: string, extra: Partial<PortfolioRow> = {}): PortfolioRow => ({
  id,
  name,
  is_default: false,
  holdings: 0,
  ...extra,
});

describe("toPortfolios", () => {
  it("puts the marked default first and keeps the holding counts", () => {
    const result = toPortfolios([row("1", "Main"), row("2", "Vault", { is_default: true, holdings: 3 })]);
    expect(result.map((p) => [p.name, p.isDefault, p.holdings])).toEqual([
      ["Vault", true, 3],
      ["Main", false, 0],
    ]);
  });

  it("handles an account with none", () => {
    expect(toPortfolios([])).toEqual([]);
  });
});

describe("listPortfolios", () => {
  it("reads them oldest first", async () => {
    let sql = "";
    const query = (async (text: string) => {
      sql = text;
      return [row("1", "Main", { is_default: true })];
    }) as Query;
    expect(await listPortfolios(query)).toHaveLength(1);
    expect(sql).toContain("order by p.created_at, p.id");
  });

  it("throws on a failed read instead of returning an empty list", async () => {
    const query = (async () => {
      throw new Error("connection lost");
    }) as Query;
    await expect(listPortfolios(query)).rejects.toThrow("connection lost");
  });
});
