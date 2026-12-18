/** Cards to add, and reads of the account's portfolios, for the holding tests (SCRUM-31). */
import { call, seedSets, uniqueTag, type BrowseSeed, type SeedVariant } from "./browse-seed";
import { addHolding } from "./portfolio-seed";

export type HoldingCard = { seed: BrowseSeed; cardId: number; name: string; setName: string };

/** A card in its own set. A variant whose finish is listed in `graded` becomes a PSA 10. */
export async function seedCard(variants: SeedVariant[], graded: string[] = []): Promise<HoldingCard> {
  const tag = uniqueTag();
  const name = `Holding ${tag}`;
  const setName = `Holding set ${tag}`;
  const seed = await seedSets(tag, [
    { slug: "hold", name: setName, releaseDate: "2000-01-01", cards: [{ name, number: "1", variants }] },
  ]);
  for (const finish of graded) {
    await call("PATCH", `variant?product_id=eq.${seed.ids[name]}&finish=eq.${encodeURIComponent(finish)}`, {
      grade_company: "PSA",
      grade_value: 10,
    });
  }
  return { seed, cardId: seed.ids[name], name, setName };
}

/** Puts one copy of the card's first variant into the portfolio, through the database. */
export async function seedHolding(portfolioId: string, cardId: number) {
  const [variant] = (await call("GET", `variant?product_id=eq.${cardId}&select=id`)) as { id: number }[];
  await addHolding(portfolioId, variant.id);
}

/** The id of the portfolio every new account gets. */
export async function mainPortfolioId(userId: string): Promise<string> {
  const [row] = (await call("GET", `portfolio?user_id=eq.${userId}&name=eq.Main&select=id`)) as { id: string }[];
  return row.id;
}
