import { cache } from "react";
import { latestDate } from "@/lib/browse/freshness";
import { createClient } from "@/lib/supabase/server";

export type CardVariant = {
  id: number;
  finish: string;
  language: string;
  grade: string | null;
  /** The newest data date a source gave a price for it, "YYYY-MM-DD", or null if it never had one. */
  checkedOn: string | null;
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
  price_check?: { last_checked_on: string }[] | null;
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
export function mapCard(row: CardRow): CardDetailData | null {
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
 * One card with its set and variants, or null for an unknown id or a sealed product. Throws when the database cannot be read.
 * Wrapped in React `cache`, so the page title and the page content share one query per request (SCRUM-54).
 */
export const getCard = cache(async (id: number): Promise<CardDetailData | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("product")
    .select("id, name, number, rarity, image_url, card_set(code, name, game(slug)), variant(id, finish, language, grade_company, grade_value, price_check(last_checked_on))")
    .eq("id", id)
    .eq("type", "card")
    .maybeSingle();
  if (error) throw error;
  return data ? mapCard(data as unknown as CardRow) : null;
});
