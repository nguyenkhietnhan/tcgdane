/** Fewest characters that start a search. */
export const MIN_QUERY_LENGTH = 2;
/** Longest text sent to the database; the rest is cut off. */
export const MAX_QUERY_LENGTH = 64;

/** Trims, collapses runs of spaces and cuts the text to the longest allowed. */
export function cleanQuery(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH).trim();
}

/** True when the cleaned text is long enough to search. */
export function isSearchable(cleaned: string): boolean {
  return cleaned.length >= MIN_QUERY_LENGTH;
}

/** One card in the results, as the search route returns it. */
export type SearchResult = {
  id: number;
  name: string;
  number: string | null;
  rarity: string | null;
  imageUrl: string | null;
  setName: string;
  setCode: string;
  /** Null or missing when the card has no price or prices could not be read (P-05). */
  price?: RowPrice | null;
};

/** The variant a result row shows (P-05). */
export type RowPrice = {
  finish: string;
  usd: number;
  /** The price one day before the last checked date, or null when the history is shorter. */
  previousUsd: number | null;
};
