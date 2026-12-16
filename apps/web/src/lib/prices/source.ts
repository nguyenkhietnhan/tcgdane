// What the price job needs from a source (D4). Nothing else may depend on a provider.

export type PriceGroup = { id: number; name: string };

export type PriceRow = {
  productId: number;
  /** The source's name for the finish. */
  finish: string;
  marketPriceUsd: number | null;
};

export type PriceSource = {
  /** Stored with every price. */
  name: string;
  /** The UTC date of the source's data, YYYY-MM-DD. */
  dataDate(): Promise<string>;
  listGroups(): Promise<PriceGroup[]>;
  getPrices(groupId: number): Promise<PriceRow[]>;
};
