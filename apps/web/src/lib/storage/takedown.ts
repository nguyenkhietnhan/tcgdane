// Removes one card image or set logo for good on a takedown request, and puts it back
// (SCRUM-163). Relative imports only: scripts load this file.

import type { Query } from "../jobs-db.ts";
import { keyFor } from "./keys.ts";
import type { Storage } from "./storage.ts";

export type Target = { kind: "card"; id: number } | { kind: "set-logo"; code: string };

export type Holder = {
  table: "product" | "card_set";
  id: number;
  /** For the person running the command. */
  label: string;
  key: string | null;
  removedKey: string | null;
  removed: boolean;
  /** Cards only: a set logo's source address is not kept. */
  sourceUrl: string | null;
};

export type TakedownStore = {
  find(target: Target): Promise<Holder | null>;
  /** Every card and set that holds, held, or has as its source one of these. */
  holding(keys: string[], sourceUrls: string[]): Promise<Holder[]>;
  mark(holder: Holder, removedKey: string | null): Promise<void>;
  clear(holder: Holder): Promise<void>;
};

const CARD = `select p.id::int as id, p.name || ' #' || p.number || ' (' || s.code || ')' as label,
    p.image_key as key, p.image_removed_key as "removedKey", p.image_removed_at is not null as removed,
    p.image_url as "sourceUrl", 'product' as "table"
  from public.product p join public.card_set s on s.id = p.set_id`;
const SET = `select s.id::int as id, 'logo of ' || s.name || ' (' || s.code || ')' as label,
    s.logo_key as key, s.logo_removed_key as "removedKey", s.logo_removed_at is not null as removed,
    null as "sourceUrl", 'card_set' as "table"
  from public.card_set s join public.game g on g.id = s.game_id`;

/** `query` runs as `service_role`. */
export function createTakedownStore(query: Query): TakedownStore {
  return {
    async find(target) {
      const rows =
        target.kind === "card"
          ? await query<Holder>(`${CARD} where p.id = $1`, [target.id])
          : await query<Holder>(`${SET} where g.slug = 'pokemon' and s.code = $1`, [target.code]);
      return rows[0] ?? null;
    },
    async holding(keys, sourceUrls) {
      const cards = await query<Holder>(
        `${CARD} where p.image_key = any($1) or p.image_removed_key = any($1) or p.image_url = any($2) order by p.id`,
        [keys, sourceUrls],
      );
      const sets = await query<Holder>(`${SET} where s.logo_key = any($1) or s.logo_removed_key = any($1) order by s.id`, [
        keys,
      ]);
      return [...cards, ...sets];
    },
    // One statement each, so the mark and the cleared key change together.
    async mark(holder, removedKey) {
      await query(
        holder.table === "product"
          ? `update public.product set image_removed_at = coalesce(image_removed_at, now()),
               image_removed_key = coalesce(image_key, image_removed_key, $2), image_key = null where id = $1`
          : `update public.card_set set logo_removed_at = coalesce(logo_removed_at, now()),
               logo_removed_key = coalesce(logo_key, logo_removed_key, $2), logo_key = null where id = $1`,
        [holder.id, removedKey],
      );
    },
    async clear(holder) {
      await query(
        holder.table === "product"
          ? "update public.product set image_removed_at = null, image_removed_key = null where id = $1"
          : "update public.card_set set logo_removed_at = null, logo_removed_key = null where id = $1",
        [holder.id],
      );
    },
  };
}

function keysOf(holder: Holder): string[] {
  const keys = [holder.key, holder.removedKey, holder.sourceUrl ? keyFor(holder.sourceUrl) : null];
  return [...new Set(keys.filter((key): key is string => !!key))];
}

/**
 * The target and every other holder of its files. A holder found can name further files, so this
 * repeats until no new one appears: no card or set may be left pointing at a deleted file.
 */
async function affected(store: TakedownStore, target: Holder): Promise<Holder[]> {
  const found = new Map([[`${target.table} ${target.id}`, target]]);
  let size = 0;
  while (found.size > size) {
    size = found.size;
    const holders = [...found.values()];
    const sources = holders.flatMap((holder) => (holder.sourceUrl ? [holder.sourceUrl] : []));
    for (const other of await store.holding([...new Set(holders.flatMap(keysOf))], [...new Set(sources)])) {
      const id = `${other.table} ${other.id}`;
      if (!found.has(id)) found.set(id, other);
    }
  }
  return [...found.values()];
}

export type Removal = { holders: Holder[]; deleted: string[]; failures: { key: string; reason: string }[] };

/** Null when there is no such card or set, or a card has no picture at all. */
export async function removeImage(store: TakedownStore, storage: Storage, target: Target): Promise<Removal | null> {
  const found = await store.find(target);
  if (!found || (found.table === "product" && !found.removed && keysOf(found).length === 0)) return null;

  const holders = await affected(store, found);
  const keys = [...new Set(holders.flatMap(keysOf))];
  // The database first: pages stop showing the picture even if a delete fails.
  for (const holder of holders) await store.mark(holder, keysOf(holder)[0] ?? null);

  const removal: Removal = { holders, deleted: [], failures: [] };
  for (const key of keys) {
    try {
      await storage.delete(key);
      removal.deleted.push(key);
    } catch (error) {
      removal.failures.push({ key, reason: error instanceof Error ? error.message : String(error) });
    }
  }
  return removal;
}

/** Null when there is no such card or set, or it was not removed. */
export async function restoreImage(store: TakedownStore, target: Target): Promise<Holder[] | null> {
  const found = await store.find(target);
  if (!found?.removed) return null;
  const holders = (await affected(store, found)).filter((holder) => holder.removed);
  for (const holder of holders) await store.clear(holder);
  return holders;
}
