// TCGCSV price source (D18): a daily copy of TCGplayer prices. Server-side only; its owner asks
// for one sync a day, about 100 ms between requests and a custom User-Agent.

import { createPacedGet, SourceError, type PacedOptions } from "../http/paced-fetch.ts";
import type { PriceRow, PriceSource } from "./source.ts";

export const TCGCSV_BASE_URL = "https://tcgcsv.com";
export const TCGCSV_USER_AGENT = "tcgdane-price-sync/0.1 (daily price job)";
/** TCGplayer's category for Pokémon (English). */
const POKEMON = 3;

export type TcgcsvOptions = PacedOptions & {
  baseUrl?: string;
};

type RawGroup = { groupId?: unknown; name?: unknown };
type RawPrice = { productId?: unknown; subTypeName?: unknown; marketPrice?: unknown };

/** The rows of a prices answer, live or archived. A row without a product or finish is left out. */
export function toPriceRows(rows: unknown[]): PriceRow[] {
  return (rows as RawPrice[]).flatMap((row): PriceRow[] => {
    if (!Number.isInteger(row?.productId) || typeof row.subTypeName !== "string") return [];
    return [
      {
        productId: row.productId as number,
        finish: row.subTypeName,
        marketPriceUsd: typeof row.marketPrice === "number" ? row.marketPrice : null,
      },
    ];
  });
}

export function createTcgcsvSource(options: TcgcsvOptions = {}): PriceSource {
  const get = createPacedGet(
    options.baseUrl ?? TCGCSV_BASE_URL,
    { "User-Agent": TCGCSV_USER_AGENT },
    options,
  );

  async function results<T>(path: string): Promise<T[]> {
    const body = await get(path, async (response) => (await response.json()) as unknown);
    const { success, results } = (body ?? {}) as { success?: unknown; results?: unknown };
    if (success !== true || !Array.isArray(results)) {
      throw new SourceError(`${path}: unexpected answer`);
    }
    return results as T[];
  }

  return {
    name: "tcgcsv",

    async dataDate() {
      const text = await get("last-updated.txt", (response) => response.text());
      // For example 2026-12-15T20:10:36+0000.
      const time = new Date(text.trim().replace(/([+-]\d{2})(\d{2})$/, "$1:$2"));
      if (Number.isNaN(time.getTime())) {
        throw new SourceError("last-updated.txt: not a date");
      }
      return time.toISOString().slice(0, 10);
    },

    async listGroups() {
      const groups = await results<RawGroup>(`tcgplayer/${POKEMON}/groups`);
      return groups.map((group) => {
        if (!Number.isInteger(group.groupId)) throw new SourceError("groups: a group has no ID");
        return { id: group.groupId as number, name: String(group.name ?? "") };
      });
    },

    async getPrices(groupId) {
      const rows = await results<RawPrice>(`tcgplayer/${POKEMON}/${groupId}/prices`);
      return toPriceRows(rows);
    },
  };
}
