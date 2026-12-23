// TCGdex catalog source (D18). Server-side only; never call it from the browser.

import { createPacedGet, SourceError, type PacedOptions } from "../http/paced-fetch.ts";

export const TCGDEX_BASE_URL = "https://api.tcgdex.net/v2/en";
export const TCGDEX_ASSET_URL = "https://assets.tcgdex.net";
export const USER_AGENT = "tcgdane-catalog-import/0.1 (catalog import script)";

export type SetListItem = {
  id: string;
  name: string;
  /** Address of the set's logo, without the file type. */
  logo?: string | null;
};

export type SetDetail = {
  id: string;
  name: string;
  releaseDate?: string | null;
  serie?: { id: string; name?: string } | null;
  cards?: CardListItem[];
};

export type CardListItem = {
  id: string;
  localId: string;
  name: string;
  image?: string | null;
};

export type VariantFlags = {
  normal?: boolean;
  reverse?: boolean;
  holo?: boolean;
  firstEdition?: boolean;
  wPromo?: boolean;
};

export type VariantDetail = {
  type?: string;
  subtype?: string | null;
  stamp?: string[];
  size?: string | null;
  foil?: string | null;
  thirdParty?: { tcgplayer?: number | null } | null;
};

export type TcgplayerFinishPrice = { productId?: number | null };

export type CardDetail = {
  id: string;
  localId: string;
  name: string;
  image?: string | null;
  rarity?: string | null;
  variants?: VariantFlags | null;
  variants_detailed?: VariantDetail[] | null;
  pricing?: { tcgplayer?: Record<string, unknown> | null } | null;
};

/** What the import needs from the source. A fake can stand in for it in tests. */
export type CatalogSource = {
  listSets(): Promise<SetListItem[]>;
  getSet(id: string): Promise<SetDetail>;
  getCard(id: string): Promise<CardDetail>;
};

export type TcgdexOptions = PacedOptions & {
  baseUrl?: string;
};

export { SourceError };

export function createTcgdexSource(options: TcgdexOptions = {}): CatalogSource {
  const get = createPacedGet(
    options.baseUrl ?? TCGDEX_BASE_URL,
    { "User-Agent": USER_AGENT, Accept: "application/json" },
    options,
  );
  const getJson = <T>(path: string) => get(path, async (response) => (await response.json()) as T);

  return {
    listSets: () => getJson<SetListItem[]>("sets"),
    getSet: (id) => getJson<SetDetail>(`sets/${encodeURIComponent(id)}`),
    getCard: (id) => getJson<CardDetail>(`cards/${encodeURIComponent(id)}`),
  };
}
