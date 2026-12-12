// Turns TCGdex data into the rows the database function takes (research.md decisions 2 to 4).

import type { CardDetail, SetDetail } from "./tcgdex.ts";

export type SetRow = {
  code: string;
  name: string;
  releaseDate: string | null;
};

export type VariantRow = {
  finish: string;
  tcgplayerProductId: number | null;
};

export type CardRow = {
  setCode: string;
  key: string;
  name: string;
  number: string;
  rarity: string | null;
  imageUrl: string | null;
  tcgdexCardId: string;
  variants: VariantRow[];
};

/** Pocket (digital-only) sets are not tracked. */
export function isPhysicalSet(set: SetDetail): boolean {
  return set.serie?.id !== "tcgp";
}

export function mapSet(set: SetDetail): SetRow {
  return {
    code: set.id,
    name: set.name,
    releaseDate: set.releaseDate ? set.releaseDate : null,
  };
}

type FlagName = "normal" | "reverse" | "holo" | "firstEdition" | "wPromo";

// Finish names follow TCGplayer. `pricingKeys` are the keys under `pricing.tcgplayer`.
const FINISHES: { flag: FlagName; finish: string; pricingKeys: string[]; detailType?: string }[] = [
  { flag: "normal", finish: "Normal", pricingKeys: ["normal"], detailType: "normal" },
  { flag: "holo", finish: "Holofoil", pricingKeys: ["holofoil"], detailType: "holo" },
  { flag: "reverse", finish: "Reverse Holofoil", pricingKeys: ["reverse-holofoil"], detailType: "reverse" },
  {
    flag: "firstEdition",
    finish: "1st Edition",
    pricingKeys: ["1st-edition-holofoil", "1st-edition", "1st-edition-normal"],
  },
  { flag: "wPromo", finish: "W Promo", pricingKeys: [] },
];

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function productIdFromPricing(card: CardDetail, keys: string[]): number | null {
  const tcgplayer = card.pricing?.tcgplayer;
  if (!tcgplayer) return null;
  for (const key of keys) {
    const entry = tcgplayer[key] as { productId?: unknown } | undefined;
    if (entry && isId(entry.productId)) return entry.productId;
  }
  return null;
}

function productIdFromDetails(card: CardDetail, finish: (typeof FINISHES)[number]): number | null {
  const withId = (card.variants_detailed ?? []).filter((detail) => isId(detail.thirdParty?.tcgplayer));
  const match =
    finish.flag === "firstEdition"
      ? withId.find((detail) => detail.stamp?.includes("1st-edition"))
      : withId.find((detail) => detail.type === finish.detailType);
  if (match) return match.thirdParty?.tcgplayer ?? null;
  // No detail is for this finish. Use an ID only when every detail agrees on it, so a finish
  // never takes another finish's product ID.
  const ids = new Set(withId.map((detail) => detail.thirdParty?.tcgplayer));
  return ids.size === 1 ? [...ids][0]! : null;
}

export function mapVariants(card: CardDetail): VariantRow[] {
  const flags = card.variants ?? {};
  const wanted = FINISHES.filter((finish) => flags[finish.flag] === true);
  // The source lists no finish: the card still gets one Normal variant.
  const finishes = wanted.length > 0 ? wanted : [FINISHES[0]];
  return finishes.map((finish) => ({
    finish: finish.finish,
    tcgplayerProductId:
      productIdFromPricing(card, finish.pricingKeys) ?? productIdFromDetails(card, finish),
  }));
}

export function mapCard(card: CardDetail, setCode: string): CardRow {
  return {
    setCode,
    key: card.id,
    name: card.name,
    number: card.localId,
    rarity: card.rarity ? card.rarity : null,
    imageUrl: card.image ? `${card.image}/high.webp` : null,
    tcgdexCardId: card.id,
    variants: mapVariants(card),
  };
}
