// Turns TCGdex data into the rows the database function takes (research.md decisions 2 to 4).

import type { CardDetail, SetDetail, VariantDetail } from "./tcgdex.ts";

export type SetRow = {
  code: string;
  name: string;
  releaseDate: string | null;
  /** The source's series name, or null. */
  era: string | null;
};

export type VariantRow = {
  finish: string;
  tcgplayerProductId: number | null;
  /** The source's price data named the ID, so it is never cleared as rejected (SCRUM-82). */
  productIdFromPrice?: boolean;
  /** IDs that belong only to other printings; a stored one is cleared (SCRUM-80). */
  rejectedProductIds?: number[];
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
    era: set.serie?.name?.trim() || null,
  };
}

type FlagName = "normal" | "reverse" | "holo" | "firstEdition" | "wPromo";

type Finish = {
  flag: FlagName;
  finish: string;
  pricingKeys: string[];
  /** The `variants_detailed` type. Set for the finishes matched to the plain printing. */
  detailType?: string;
};

// Finish names follow TCGplayer. `pricingKeys` are the keys under `pricing.tcgplayer`; old
// sets name the plain printing "unlimited".
const FINISHES: Finish[] = [
  { flag: "normal", finish: "Normal", pricingKeys: ["normal", "unlimited"], detailType: "normal" },
  {
    flag: "holo",
    finish: "Holofoil",
    pricingKeys: ["holofoil", "unlimited-holofoil"],
    detailType: "holo",
  },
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

// Foil patterns sold as their own products (sv08.5, me02.5). Other foils (such as "cosmos"
// or "gold") can be the ordinary holo of a card.
const OTHER_PRINTING_FOILS = [
  "pokeball",
  "masterball",
  "duskball",
  "friendball",
  "loveball",
  "quickball",
  "energy",
  "team-rocket",
];

/** The unstamped, unlimited, standard-size printing. Anything else is another product. */
function isPlain(detail: VariantDetail): boolean {
  return (
    !detail.stamp?.length &&
    (!detail.subtype || detail.subtype === "unlimited") &&
    (!detail.size || detail.size === "standard") &&
    !OTHER_PRINTING_FOILS.includes(detail.foil ?? "")
  );
}

function detailsWithId(card: CardDetail): VariantDetail[] {
  return (card.variants_detailed ?? []).filter((detail) => isId(detail.thirdParty?.tcgplayer));
}

/** The product ID only when every detail names the same one. */
function agreedId(details: VariantDetail[]): number | null {
  const ids = new Set(details.map((detail) => detail.thirdParty!.tcgplayer!));
  return ids.size === 1 ? [...ids][0] : null;
}

function productIdFromDetails(card: CardDetail, finish: Finish): number | null {
  const withId = detailsWithId(card);
  if (finish.detailType) {
    // A wrong price is worse than none (SCRUM-80): plain printings only. A finish with no
    // detail of its own may share the one product the others agree on.
    const own = withId.filter((detail) => detail.type === finish.detailType);
    return agreedId((own.length > 0 ? own : withId).filter(isPlain));
  }
  // 1st Edition and W Promo are stamped printings themselves.
  const match =
    finish.flag === "firstEdition"
      ? withId.find((detail) => detail.stamp?.includes("1st-edition"))
      : withId.find((detail) => detail.type === undefined);
  return match ? match.thirdParty!.tcgplayer! : agreedId(withId);
}

/** Old sets sell the 1st Edition printing and the plain one under one product. */
function sharesPlainProduct(detail: VariantDetail): boolean {
  return isPlain({ ...detail, stamp: detail.stamp?.filter((stamp) => stamp !== "1st-edition") });
}

/** IDs named by other printings only, never by a printing the plain product also sells. */
function otherPrintingIds(card: CardDetail): number[] {
  const withId = detailsWithId(card);
  const plain = new Set(
    withId.filter(sharesPlainProduct).map((detail) => detail.thirdParty!.tcgplayer!),
  );
  const others = withId
    .filter((detail) => !sharesPlainProduct(detail))
    .map((detail) => detail.thirdParty!.tcgplayer!);
  return [...new Set(others)].filter((id) => !plain.has(id));
}

export function mapVariants(card: CardDetail): VariantRow[] {
  const flags = card.variants ?? {};
  const wanted = FINISHES.filter((finish) => flags[finish.flag] === true);
  // The source lists no finish: the card still gets one Normal variant.
  const finishes = wanted.length > 0 ? wanted : [FINISHES[0]];
  const others = otherPrintingIds(card);
  return finishes.map((finish) => {
    const priceId = productIdFromPricing(card, finish.pricingKeys);
    const tcgplayerProductId = priceId ?? productIdFromDetails(card, finish);
    const row: VariantRow = { finish: finish.finish, tcgplayerProductId };
    if (priceId !== null) row.productIdFromPrice = true;
    const rejected = finish.detailType ? others.filter((id) => id !== tcgplayerProductId) : [];
    if (rejected.length > 0) row.rejectedProductIds = rejected;
    return row;
  });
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
