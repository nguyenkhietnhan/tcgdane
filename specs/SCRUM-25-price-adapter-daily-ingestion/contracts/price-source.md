# Contract: price source

```ts
type PriceRow = { productId: number; finish: string; marketPriceUsd: number | null };
type PriceGroup = { id: number; name: string };
type PriceSource = {
  name: string;                        // stored in price_point.source
  dataDate(): Promise<string>;         // UTC date, YYYY-MM-DD
  listGroups(): Promise<PriceGroup[]>;
  getPrices(groupId: number): Promise<PriceRow[]>;
};
```

A failed request throws. The TCGCSV implementation sends a custom User-Agent, keeps 100 ms between requests and retries 429, 5xx and network errors.
