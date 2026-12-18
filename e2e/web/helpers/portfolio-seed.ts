/**
 * Prepares portfolios and holdings for the portfolio tests (SCRUM-30) through the local Supabase
 * REST API with the service role key. Deleting the account removes all of them; remove the seeded
 * cards afterwards, because a held variant cannot be deleted.
 */
import { removeSets, seedSets, uniqueTag, type BrowseSeed } from "./browse-seed";

async function call(method: string, path: string, body?: unknown): Promise<unknown[]> {
  const key = process.env.E2E_SUPABASE_SERVICE_ROLE_KEY as string;
  const response = await fetch(`${process.env.E2E_SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method} ${path} failed: ${response.status} ${await response.text()}`);
  return (await response.json()) as unknown[];
}

/** Adds portfolios to the account and returns their ids, in the given order. */
export async function addPortfolios(userId: string, names: string[]): Promise<string[]> {
  const rows = (await call("POST", "portfolio", names.map((name) => ({ user_id: userId, name })))) as { id: string }[];
  return rows.map((row) => row.id);
}

/** Removes every portfolio of the account, the default too (server jobs may). */
export async function removePortfolios(userId: string) {
  await call("DELETE", `portfolio?user_id=eq.${userId}`);
}

/** A card with one variant, to hold. */
export async function seedHeldCard(): Promise<{ seed: BrowseSeed; variantId: number }> {
  const tag = uniqueTag();
  const card = `Held ${tag}`;
  const seed = await seedSets(tag, [
    {
      slug: "held",
      name: `Held set ${tag}`,
      releaseDate: "2000-01-01",
      cards: [{ name: card, number: "1", variants: [{ finish: "Normal" }] }],
    },
  ]);
  const [variant] = (await call("GET", `variant?product_id=eq.${seed.ids[card]}&select=id`)) as { id: number }[];
  return { seed, variantId: variant.id };
}

export async function addHolding(portfolioId: string, variantId: number) {
  await call("POST", "holding", { portfolio_id: portfolioId, variant_id: variantId, condition: "NM", quantity: 1 });
}

/** Removes one portfolio, as another tab or device would. */
export async function removePortfolio(portfolioId: string) {
  await call("DELETE", `portfolio?id=eq.${portfolioId}`);
}

/** Removes one holding from the portfolio. */
export async function removeOneHolding(portfolioId: string) {
  const [holding] = (await call("GET", `holding?portfolio_id=eq.${portfolioId}&select=id&limit=1`)) as { id: string }[];
  await call("DELETE", `holding?id=eq.${holding.id}`);
}

export { removeSets };
