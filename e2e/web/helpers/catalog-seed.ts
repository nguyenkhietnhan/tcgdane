/**
 * Puts a few cards into the local Supabase through its REST API with the service role key,
 * and removes them again. Needs E2E_SUPABASE_URL and E2E_SUPABASE_SERVICE_ROLE_KEY.
 * The key is read from the environment and never written anywhere.
 */

export type SeedCard = { name: string; number: string; rarity?: string };

export const seedConfigured = Boolean(
  process.env.E2E_SUPABASE_URL && process.env.E2E_SUPABASE_SERVICE_ROLE_KEY,
);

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
  return method === "DELETE" ? [] : ((await response.json()) as unknown[]);
}

export type SeededSet = { gameId: number; setId: number; setName: string };

/** One game, one set and the given cards, all named from `tag` so they are unique to this run. */
export async function seedCards(tag: string, cards: SeedCard[]): Promise<SeededSet> {
  const [game] = (await call("POST", "game", { slug: `e2e-${tag}`, name: `E2E ${tag}` })) as { id: number }[];
  const setName = `E2E Set ${tag}`;
  const [set] = (await call("POST", "card_set", {
    game_id: game.id,
    code: `e2e-${tag}`,
    name: setName,
    release_date: "2026-01-01",
  })) as { id: number }[];
  await call(
    "POST",
    "product",
    cards.map((card, index) => ({
      set_id: set.id,
      key: `e2e-${tag}-${index}`,
      type: "card",
      name: card.name,
      number: card.number,
      rarity: card.rarity ?? null,
    })),
  );
  return { gameId: game.id, setId: set.id, setName };
}

/** Deletes what `seedCards` made: the cards, the set, then the game. */
export async function removeSeed(seeded: SeededSet) {
  await call("DELETE", `product?set_id=eq.${seeded.setId}`);
  await call("DELETE", `card_set?id=eq.${seeded.setId}`);
  await call("DELETE", `game?id=eq.${seeded.gameId}`);
}
