export const RECENT_KEY = "tcgdane.recentSearches";
export const MAX_RECENT = 10;

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** The browser's storage, or undefined when it is missing or blocked. */
function defaultStore(): Store | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

/** Recent searches, newest first. Any storage problem gives an empty list. */
export function loadRecent(store: Store | undefined = defaultStore()): string[] {
  try {
    const parsed: unknown = JSON.parse(store?.getItem(RECENT_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item !== "").slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

/**
 * Adds a search at the top, without a duplicate (compared in lower case), and keeps the latest 10.
 * Returns what is now stored, so a blocked or full storage gives a list without the new search.
 */
export function addRecent(text: string, store: Store | undefined = defaultStore()): string[] {
  const term = text.trim();
  if (!term) return loadRecent(store);
  const next = [term, ...loadRecent(store).filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(
    0,
    MAX_RECENT,
  );
  try {
    store?.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the search still works, it is just not kept.
  }
  return loadRecent(store);
}

/** Empties the list. */
export function clearRecent(store: Store | undefined = defaultStore()): string[] {
  try {
    store?.removeItem(RECENT_KEY);
  } catch {
    // Nothing to do.
  }
  return [];
}
