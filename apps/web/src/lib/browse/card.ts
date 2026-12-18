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
import { createClient } from "@/lib/supabase/server";

export type CardVariant = {
  id: number;
  finish: string;
  language: string;
  grade: string | null;
  /** The newest data date a source gave a price for it, "YYYY-MM-DD", or null if it never had one. */
  checkedOn: string | null;
  /** The market price and its history (P-04), or null if it has none. */
  price: VariantPrice | null;
};

export type CardDetailData = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  imageUrl: string | null;
  set: { gameSlug: string; code: string; name: string };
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
type SetEmbed = { code: string; name: string; game: GameEmbed };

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
    }))
    .sort((a, b) => a.finish.localeCompare(b.finish) || a.language.localeCompare(b.language));
  return {
    id: row.id,
    name: row.name,
    number: row.number,
    rarity: row.rarity,
    imageUrl: row.image_url,
    set: { gameSlug: game.slug, code: set.code, name: set.name },
    variants,
  };
}

/**
 * The recorded price runs of the given sources (SCRUM-86), newest first so a row limit on the
 * server only drops dates older than any range. None while the database has no such table.
 */
async function getPriceRuns(
  supabase: Awaited<ReturnType<typeof createClient>>,
  sources: string[],
): Promise<PriceRunRow[]> {
  if (sources.length === 0) return [];
  const { data, error } = await supabase
    .from("price_run")
    .select("source, data_date")
    .in("source", sources)
    .order("data_date", { ascending: false });
  // PGRST205: the table is not there yet. Any other failure is a real one.
  if (error?.code === "PGRST205") return [];
  if (error) throw error;
  return data as PriceRunRow[];
}

/**
 * One card with its set and variants, or null for an unknown id or a sealed product. Throws when the database cannot be read.
 * Wrapped in React `cache`, so the page title and the page content share one query per request (SCRUM-54).
 */
export const getCard = cache(async (id: number): Promise<CardDetailData | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product")
    .select("id, name, number, rarity, image_url, card_set(code, name, game(slug)), variant(id, finish, language, grade_company, grade_value, price_check(source, last_checked_on), price_point(source, effective_date, market_price_usd))")
    .eq("id", id)
    .eq("type", "card")
    // Newest first, so a row limit on the server only ever drops history older than any range.
    .order("effective_date", { referencedTable: "variant.price_point", ascending: false })
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as unknown as CardRow;
  const sources = (row.variant ?? []).flatMap((v) => newestCheck(v.price_check ?? [])?.source ?? []);
  return mapCard(row, await getPriceRuns(supabase, [...new Set(sources)]));
});
