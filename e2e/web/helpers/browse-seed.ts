/**
 * Seeds sets and cards for the set-browsing tests (SCRUM-23) through the local Supabase REST API
 * with the service role key, and removes them again. Needs E2E_SUPABASE_URL and
 * E2E_SUPABASE_SERVICE_ROLE_KEY (see catalog-seed.ts). Everything is named from a unique tag.
 */
import { seedConfigured } from "./catalog-seed";

export { seedConfigured };

export type BrowseCard = {
  name: string;
  /** A card number, or null for a card with none. */
  number: string | null;
  rarity?: string | null;
  imageUrl?: string | null;
  /** Defaults to "card". */
  type?: "card" | "sealed";
};

export type BrowseSet = {
  /** Suffix of the set code, unique within the tag. */
  slug: string;
  name: string;
  /** YYYY-MM-DD, or null for a set with no release date. */
  releaseDate: string | null;
  cards?: BrowseCard[];
};

export type BrowseSeed = { gameId: number; codes: Record<string, string> };

/** A short unique tag for one test run. */
export function uniqueTag(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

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

/** One game with the given sets and their cards. `codes` maps each slug to its set code. */
export async function seedSets(tag: string, sets: BrowseSet[]): Promise<BrowseSeed> {
  const [game] = (await call("POST", "game", { slug: `e2e-b-${tag}`, name: `E2E Browse ${tag}` })) as { id: number }[];
  const codes: Record<string, string> = {};
  for (const set of sets) codes[set.slug] = `e2e-${tag}-${set.slug}`;

  const rows = (await call(
    "POST",
    "card_set",
    sets.map((set) => ({
      game_id: game.id,
      code: codes[set.slug],
      name: set.name,
      release_date: set.releaseDate,
    })),
  )) as { id: number; code: string }[];
  const idByCode = new Map(rows.map((row) => [row.code, row.id]));

  const products = sets.flatMap((set) =>
    (set.cards ?? []).map((card, index) => ({
      set_id: idByCode.get(codes[set.slug]),
      key: `${set.slug}-${index}`,
      type: card.type ?? "card",
      name: card.name,
      number: card.number,
      rarity: card.rarity ?? null,
      image_url: card.imageUrl ?? null,
    })),
  );
  if (products.length > 0) await call("POST", "product", products);
  return { gameId: game.id, codes };
}

/** Deletes what `seedSets` made: the cards, the sets, then the game. */
export async function removeSets(seed: BrowseSeed) {
  const ids = (await call("GET", `card_set?game_id=eq.${seed.gameId}&select=id`)) as { id: number }[];
  if (ids.length > 0) {
    await call("DELETE", `product?set_id=in.(${ids.map((row) => row.id).join(",")})`);
  }
  await call("DELETE", `card_set?game_id=eq.${seed.gameId}`);
  await call("DELETE", `game?id=eq.${seed.gameId}`);
}

/** `count` cards named "<prefix> 01", "<prefix> 02", ... numbered 1, 2, ... */
export function numberedCards(prefix: string, count: number): BrowseCard[] {
  return Array.from({ length: count }, (_, index) => ({
    name: `${prefix} ${String(index + 1).padStart(2, "0")}`,
    number: String(index + 1),
    rarity: "Common",
  }));
}
