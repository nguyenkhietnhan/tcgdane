import { createClient } from "@/lib/supabase/server";
import { PAGE_SIZE, pageOffset } from "./pagination";

export type SetSummary = {
  gameSlug: string;
  code: string;
  name: string;
  releaseDate: string | null;
  cardCount: number;
};

export type SetCard = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  imageUrl: string | null;
};

export type Page<T> = { items: T[]; total: number };

type SetRow = {
  game_slug: string;
  code: string;
  name: string;
  release_date: string | null;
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
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_sets", {
    page_size: PAGE_SIZE,
    page_offset: pageOffset(page),
  });
  if (error) throw error;
  const rows = (data ?? []) as SetRow[];
  return {
    items: rows.map((row) => ({
      gameSlug: row.game_slug,
      code: row.code,
      name: row.name,
      releaseDate: row.release_date,
      cardCount: Number(row.card_count),
    })),
    total: rows.length > 0 ? Number(rows[0].total_count) : 0,
  };
}

/** One set of one game, or null when the game or the code is unknown. A code is unique only within its game. */
export async function getSet(
  gameSlug: string,
  code: string,
): Promise<{ gameSlug: string; code: string; name: string; releaseDate: string | null } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("card_set")
    .select("code, name, release_date, game!inner(slug)")
    .eq("game.slug", gameSlug)
    .eq("code", code)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data
    ? { gameSlug, code: data.code, name: data.name, releaseDate: data.release_date }
    : null;
}

/** One page of a set's cards in number order. Throws when the database cannot be read. */
export async function listSetCards(gameSlug: string, code: string, page: number): Promise<Page<SetCard>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_set_cards", {
    game_slug: gameSlug,
    set_code: code,
    page_size: PAGE_SIZE,
    page_offset: pageOffset(page),
  });
  if (error) throw error;
  const rows = (data ?? []) as CardRow[];
  return {
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      number: row.number,
      rarity: row.rarity,
      imageUrl: row.image_url,
    })),
    total: rows.length > 0 ? Number(rows[0].total_count) : 0,
  };
}
