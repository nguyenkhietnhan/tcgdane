// TCGdex catalog source (D18). Server-side only; never call it from the browser.

export const TCGDEX_BASE_URL = "https://api.tcgdex.net/v2/en";
export const USER_AGENT = "tcgdane-catalog-import/0.1 (catalog import script)";

export type SetListItem = {
  id: string;
  name: string;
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
  stamp?: string[];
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

export type TcgdexOptions = {
  baseUrl?: string;
  /** Smallest gap between two requests, in milliseconds. */
  minGapMs?: number;
  /** How many times a failed request is tried again. */
  retries?: number;
  /** Wait before the first retry; it doubles each time. */
  retryWaitMs?: number;
  fetchFn?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
};

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class SourceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SourceError";
  }
}

export function createTcgdexSource(options: TcgdexOptions = {}): CatalogSource {
  const baseUrl = options.baseUrl ?? TCGDEX_BASE_URL;
  const minGapMs = options.minGapMs ?? 100;
  const retries = options.retries ?? 3;
  const retryWaitMs = options.retryWaitMs ?? 500;
  const fetchFn = options.fetchFn ?? fetch;
  const sleep = options.sleep ?? defaultSleep;
  const now = options.now ?? Date.now;

  let lastRequestAt = -Infinity;

  async function pace() {
    const wait = lastRequestAt + minGapMs - now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = now();
  }

  async function getJson<T>(path: string): Promise<T> {
    let wait = retryWaitMs;
    for (let attempt = 0; ; attempt++) {
      await pace();
      let failure: string;
      try {
        const response = await fetchFn(`${baseUrl}/${path}`, {
          headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
        });
        if (response.ok) return (await response.json()) as T;
        // A missing item will not appear by asking again.
        if (response.status === 404) throw new SourceError(`${path}: not found`);
        failure = `${path}: HTTP ${response.status}`;
        if (response.status !== 429 && response.status < 500) throw new SourceError(failure);
      } catch (error) {
        if (error instanceof SourceError) throw error;
        failure = `${path}: ${error instanceof Error ? error.message : String(error)}`;
      }
      if (attempt >= retries) throw new SourceError(failure);
      await sleep(wait);
      wait *= 2;
    }
  }

  return {
    listSets: () => getJson<SetListItem[]>("sets"),
    getSet: (id) => getJson<SetDetail>(`sets/${encodeURIComponent(id)}`),
    getCard: (id) => getJson<CardDetail>(`cards/${encodeURIComponent(id)}`),
  };
}
