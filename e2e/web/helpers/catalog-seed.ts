/** Puts a few cards into the test database, and removes them again. */
import { call } from "./db";

export type SeedCard = { name: string; number: string; rarity?: string };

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
