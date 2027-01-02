import type { CardSummary } from "@/lib/cards/card";
import { readAsVisitor } from "@/lib/db";
import { loadOffers } from "@/lib/search/row-prices";
import { PAGE_SIZE, pageOffset } from "./pagination";
import { imageSrc } from "@/lib/storage/keys";

export type SetSummary = {
  gameSlug: string;
  code: string;
  name: string;
  releaseDate: string | null;
  era: string | null;
  logoUrl: string | null;
  cardCount: number;
};

export type SetDetail = Omit<SetSummary, "cardCount">;

export type Page<T> = { items: T[]; total: number };

type SetRow = {
  game_slug: string;
  code: string;
  name: string;
  release_date: string | null;
  era: string | null;
  logo_key: string | null;
  card_count: number | string;
  total_count: number | string;
};

type CardRow = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  image_url: string | null;
  total_count: number | string;
};

/** One page of sets, newest release first. Throws when the database cannot be read. */
export async function listSets(page: number): Promise<Page<SetSummary>> {
  const rows = await readAsVisitor((query) =>
    query<SetRow>("select * from public.list_sets(page_size => $1, page_offset => $2)", [
      PAGE_SIZE,
      pageOffset(page),
    ]),
  );
  return {
    items: rows.map((row) => ({
      gameSlug: row.game_slug,
      code: row.code,
      name: row.name,
      releaseDate: row.release_date,
      era: row.era,
      logoUrl: imageSrc(row.logo_key),
      cardCount: Number(row.card_count),
    })),
    total: rows.length > 0 ? Number(rows[0].total_count) : 0,
  };
}

/** One set of one game, or null when the game or the code is unknown. A code is unique only within its game. */
export async function getSet(gameSlug: string, code: string): Promise<SetDetail | null> {
  const [set] = await readAsVisitor((query) =>
    query<{ code: string; name: string; release_date: string | null; era: string | null; logo_key: string | null }>(
      `select s.code, s.name, s.release_date, s.era, s.logo_key
         from public.card_set s join public.game g on g.id = s.game_id
        where g.slug = $1 and s.code = $2
        limit 1`,
      [gameSlug, code],
    ),
  );
  return set
    ? {
        gameSlug,
        code: set.code,
        name: set.name,
        releaseDate: set.release_date,
        era: set.era,
        logoUrl: imageSrc(set.logo_key),
      }
    : null;
}

/** One page of a set's cards in number order, with what their tiles show. Throws when the database cannot be read. */
export async function listSetCards(
  set: { gameSlug: string; code: string; name: string },
  page: number,
): Promise<Page<CardSummary>> {
  const rows = await readAsVisitor((query) =>
    query<CardRow>(
      "select * from public.list_set_cards(game_slug => $1, set_code => $2, page_size => $3, page_offset => $4)",
      [set.gameSlug, set.code, PAGE_SIZE, pageOffset(page)],
    ),
  );
  const offers = await loadOffers(rows.map((row) => Number(row.id)));
  return {
    items: rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      number: row.number,
      setName: set.name,
      rarity: row.rarity,
      imageUrl: imageSrc(row.image_url),
      ...(offers.get(Number(row.id)) ?? { price: null, printing: null }),
    })),
    total: rows.length > 0 ? Number(rows[0].total_count) : 0,
  };
}
