import { cache } from "react";
import { latestDate } from "@/lib/browse/freshness";
import {
  newestCheck,
  type PriceCheckRow,
  type PricePointRow,
  type PriceRunRow,
  type VariantPrice,
  variantPrice,
} from "@/lib/browse/history";
import { type Query, readAsVisitor } from "@/lib/db";
import { imageSrc } from "@/lib/storage/keys";

export type CardVariant = {
  id: number;
  finish: string;
  language: string;
  grade: string | null;
  /** The newest data date a source gave a price for it, "YYYY-MM-DD", or null if it never had one. */
  checkedOn: string | null;
  /** The market price and its history (P-04), or null if it has none. */
  price: VariantPrice | null;
  /** Where that price comes from: the source checked most recently, or null without a check. */
  source: string | null;
};

export type CardDetailData = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  imageUrl: string | null;
  set: { gameSlug: string; code: string; name: string; releaseDate: string | null };
  variants: CardVariant[];
};

type VariantRow = {
  id: number;
  finish: string;
  language: string;
  grade_company: string | null;
  grade_value: number | string | null;
  price_check?: PriceCheckRow[] | null;
  price_point?: PricePointRow[] | null;
};

type GameEmbed = { slug: string } | { slug: string }[] | null;
type SetEmbed = { code: string; name: string; release_date?: string | null; game: GameEmbed };

type CardRow = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  image_url: string | null;
  card_set: SetEmbed | SetEmbed[] | null;
  variant: VariantRow[] | null;
};

/** A card id from the address: a plain positive whole number of at most 15 digits, else null. */
export function parseCardId(value: string): number | null {
  return /^[1-9][0-9]{0,14}$/.test(value) ? Number(value) : null;
}

/** Turns a database row into what the page shows. Variants are sorted by finish, then language. */
export function mapCard(row: CardRow, runs: PriceRunRow[] = []): CardDetailData | null {
  const set = Array.isArray(row.card_set) ? row.card_set[0] : row.card_set;
  if (!set) return null;
  const game = Array.isArray(set.game) ? set.game[0] : set.game;
  if (!game) return null;
  const variants = (row.variant ?? [])
    .map((v) => ({
      id: v.id,
      finish: v.finish,
      language: v.language,
      grade: v.grade_company && v.grade_value !== null ? `${v.grade_company} ${Number(v.grade_value)}` : null,
      checkedOn: latestDate((v.price_check ?? []).map((c) => c.last_checked_on)),
      price: variantPrice(v.price_check ?? [], v.price_point ?? [], runs),
      source: newestCheck(v.price_check ?? [])?.source ?? null,
    }))
    .sort((a, b) => a.finish.localeCompare(b.finish) || a.language.localeCompare(b.language));
  return {
    id: row.id,
    name: row.name,
    number: row.number,
    rarity: row.rarity,
    imageUrl: imageSrc(row.image_url),
    set: { gameSlug: game.slug, code: set.code, name: set.name, releaseDate: set.release_date ?? null },
    variants,
  };
}

// The card with its set, variants, checks and price history as one row. Points are newest first.
const CARD_SQL = `
  select p.id, p.name, p.number, p.rarity, p.image_key as image_url,
    json_build_object('code', s.code, 'name', s.name, 'release_date', s.release_date, 'game', json_build_object('slug', g.slug)) as card_set,
    coalesce((
      select json_agg(json_build_object(
        'id', v.id, 'finish', v.finish, 'language', v.language,
        'grade_company', v.grade_company, 'grade_value', v.grade_value,
        'price_check', coalesce((
          select json_agg(json_build_object('source', c.source, 'last_checked_on', c.last_checked_on))
            from public.price_check c where c.variant_id = v.id), '[]'),
        'price_point', coalesce((
          select json_agg(json_build_object(
              'source', pp.source, 'effective_date', pp.effective_date, 'market_price_usd', pp.market_price_usd)
              order by pp.effective_date desc)
            from public.price_point pp where pp.variant_id = v.id), '[]')
      ) order by v.id)
        from public.variant v where v.product_id = p.id), '[]') as variant
  from public.product p
  join public.card_set s on s.id = p.set_id
  join public.game g on g.id = s.game_id
  where p.id = $1 and p.type = 'card'`;

/** The recorded price runs of the given sources (SCRUM-86), newest first. */
async function getPriceRuns(query: Query, sources: string[]): Promise<PriceRunRow[]> {
  if (sources.length === 0) return [];
  return query<PriceRunRow>(
    "select source, data_date from public.price_run where source = any($1) order by data_date desc",
    [sources],
  );
}

/**
 * One card with its set and variants, or null for an unknown id or a sealed product. Throws when the database cannot be read.
 * Wrapped in React `cache`, so the page title and the page content share one query per request (SCRUM-54).
 */
export const getCard = cache(
  async (id: number): Promise<CardDetailData | null> =>
    readAsVisitor(async (query) => {
      const [row] = await query<CardRow>(CARD_SQL, [id]);
      if (!row) return null;
      const sources = (row.variant ?? []).flatMap((v) => newestCheck(v.price_check ?? [])?.source ?? []);
      return mapCard(row, await getPriceRuns(query, [...new Set(sources)]));
    }),
);
