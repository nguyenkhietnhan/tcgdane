/**
 * Seeds sets and cards for the set-browsing tests (SCRUM-23) through the local Supabase REST API
 * with the service role key, and removes them again. If a request fails part way, `seedSets` removes what
 * it had already created (never a game that existed before) and rethrows the original error. Needs E2E_SUPABASE_URL and
 * E2E_SUPABASE_SERVICE_ROLE_KEY (see catalog-seed.ts). Everything is named from a unique tag.
 */
import { seedConfigured } from "./catalog-seed";

export { seedConfigured };

export type SeedVariant = {
  finish: string;
  language?: string;
  /** Price checks to add (SCRUM-26): the data date, "YYYY-MM-DD"; the source defaults to "tcgcsv". */
  checks?: { date: string; source?: string }[];
  /** A price point to add (SCRUM-26): since when the price applies, and its amount in USD. */
  price?: { date: string; usd: number };
  /** Several price points (SCRUM-28), such as a history; the source defaults to "tcgcsv". */
  prices?: { date: string; usd: number; source?: string }[];
};

export type BrowseCard = {
  name: string;
  /** A card number, or null for a card with none. */
  number: string | null;
  rarity?: string | null;
  imageUrl?: string | null;
  /** Defaults to "card". */
  type?: "card" | "sealed";
  /** Variants to add to the card (SCRUM-24); none by default. Language defaults to "en". */
  variants?: SeedVariant[];
};

export type BrowseSet = {
  /** Suffix of the set code, unique within the tag. */
  slug: string;
  /** The whole set code, when it must be the same in two games. Defaults to "e2e-<tag>-<slug>". */
  code?: string;
  name: string;
  /** YYYY-MM-DD, or null for a set with no release date. */
  releaseDate: string | null;
  cards?: BrowseCard[];
};

export type BrowseSeed = {
  gameId: number;
  /** The game's short name, the first part of a set address (/sets/<game>/<code>). */
  gameSlug: string;
  /** The ids of the seeded sets. */
  setIds: number[];
  /** False when the sets went into a game that already existed; that game is left alone on removal. */
  ownsGame: boolean;
  codes: Record<string, string>;
  /** The product id of each seeded card or sealed product, by its name (names must be unique in a test). */
  ids: Record<string, number>;
};

/** A short unique tag for one test run. */
export function uniqueTag(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function call(method: string, path: string, body?: unknown): Promise<unknown[]> {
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

export type SeedOptions = {
  /** Added to the new game's short name, so a second game for the same tag differs from the first. */
  gameSuffix?: string;
  /** Put the sets into a game that already exists (such as "pokemon") instead of making a new one. */
  existingGameSlug?: string;
};

/**
 * One game with the given sets and their cards. `codes` maps each slug to its set code. By default the
 * game is new and unique to the tag; see `SeedOptions`.
 */
export async function seedSets(tag: string, sets: BrowseSet[], options: SeedOptions = {}): Promise<BrowseSeed> {
  // What has been created so far; if a later request fails, `removeSets` deletes exactly this.
  const made: BrowseSeed = { gameId: 0, gameSlug: "", setIds: [], ownsGame: false, codes: {}, ids: {} };
  try {
    return await createSeed(tag, sets, options, made);
  } catch (error) {
    if (made.gameId !== 0 || made.setIds.length > 0) {
      try {
        await removeSets(made);
      } catch {
        // The seed's own error is the one worth reporting.
      }
    }
    throw error;
  }
}

async function createSeed(tag: string, sets: BrowseSet[], options: SeedOptions, made: BrowseSeed): Promise<BrowseSeed> {
  const ownsGame = options.existingGameSlug === undefined;
  const gameSlug = options.existingGameSlug ?? `e2e-b-${tag}${options.gameSuffix ?? ""}`;
  const [game] = ownsGame
    ? ((await call("POST", "game", { slug: gameSlug, name: `E2E Browse ${tag}${options.gameSuffix ?? ""}` })) as { id: number }[])
    : ((await call("GET", `game?slug=eq.${encodeURIComponent(gameSlug)}&select=id`)) as { id: number }[]);
  if (!game) throw new Error(`game ${gameSlug} does not exist`);
  // A game that already existed is never removed, so only record it as made when the seed created it.
  made.gameId = ownsGame ? game.id : 0;
  made.gameSlug = gameSlug;
  made.ownsGame = ownsGame;
  const codes: Record<string, string> = {};
  for (const set of sets) codes[set.slug] = set.code ?? `e2e-${tag}-${set.slug}`;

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
  made.setIds = rows.map((row) => row.id);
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
  const ids: Record<string, number> = {};
  if (products.length > 0) {
    const made = (await call("POST", "product", products)) as { id: number; set_id: number; key: string; name: string }[];
    for (const row of made) ids[row.name] = row.id;
    const variants = sets.flatMap((set) =>
      (set.cards ?? []).flatMap((card, index) => {
        const product = made.find((row) => row.set_id === idByCode.get(codes[set.slug]) && row.key === `${set.slug}-${index}`);
        return (card.variants ?? []).map((variant) => ({
          seed: variant,
          product_id: product?.id,
          finish: variant.finish,
          language: variant.language ?? "en",
        }));
      }),
    );
    if (variants.length > 0) {
      const rows = (await call(
        "POST",
        "variant",
        variants.map(({ product_id, finish, language }) => ({ product_id, finish, language })),
      )) as VariantRow[];
      await seedPrices(variants, rows);
    }
  }
  return { gameId: game.id, gameSlug, setIds: rows.map((row) => row.id), ownsGame, codes, ids };
}

type VariantRow = { id: number; product_id: number; finish: string; language: string };

/** Price checks and points for the seeded variants. Removing a variant removes them too. */
async function seedPrices(seeded: { seed: SeedVariant; product_id?: number; finish: string; language: string }[], rows: VariantRow[]) {
  const idOf = (v: (typeof seeded)[number]) =>
    rows.find((row) => row.product_id === v.product_id && row.finish === v.finish && row.language === v.language)?.id;
  const checks = seeded.flatMap((v) =>
    (v.seed.checks ?? []).map((c) => ({ variant_id: idOf(v), source: c.source ?? "tcgcsv", last_checked_on: c.date })),
  );
  const points = seeded.flatMap((v) =>
    [...(v.seed.price ? [v.seed.price] : []), ...(v.seed.prices ?? [])].map((p: { date: string; usd: number; source?: string }) => ({
      variant_id: idOf(v),
      source: p.source ?? "tcgcsv",
      effective_date: p.date,
      market_price_usd: p.usd,
    })),
  );
  if (checks.length > 0) await call("POST", "price_check", checks);
  if (points.length > 0) await call("POST", "price_point", points);
}

/** Deletes what `seedSets` made: the cards, the sets, then the game (only when the seed made it). */
export async function removeSets(seed: BrowseSeed) {
  if (seed.setIds.length > 0) {
    const setIds = seed.setIds.join(",");
    const products = (await call("GET", `product?set_id=in.(${setIds})&select=id`)) as { id: number }[];
    if (products.length > 0) {
      await call("DELETE", `variant?product_id=in.(${products.map((row) => row.id).join(",")})`);
    }
    await call("DELETE", `product?set_id=in.(${setIds})`);
  }
  if (seed.setIds.length > 0) await call("DELETE", `card_set?id=in.(${seed.setIds.join(",")})`);
  if (seed.ownsGame && seed.gameId !== 0) await call("DELETE", `game?id=eq.${seed.gameId}`);
}

/** `count` cards named "<prefix> 01", "<prefix> 02", ... numbered 1, 2, ... */
export function numberedCards(prefix: string, count: number): BrowseCard[] {
  return Array.from({ length: count }, (_, index) => ({
    name: `${prefix} ${String(index + 1).padStart(2, "0")}`,
    number: String(index + 1),
    rarity: "Common",
  }));
}
