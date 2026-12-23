import type { CardPrice, Printing } from "@/lib/search/price";

/** What a card tile and list row show (SCRUM-136). */
export type CardSummary = {
  id: number;
  name: string;
  number: string | null;
  setName: string;
  rarity: string | null;
  imageUrl: string | null;
  price: CardPrice | null;
  /** The printing `+` adds; null when the card has none. */
  printing: Printing | null;
};

/** The catalog writes "None" for a card without a rarity, which is not a rarity to show (B3). */
export function shownRarity(rarity: string | null): string | null {
  return rarity && rarity.toLowerCase() !== "none" ? rarity : null;
}
