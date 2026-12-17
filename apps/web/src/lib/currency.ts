// The currencies a visitor can choose (D1).

export const CURRENCIES = ["USD", "VND"] as const;
export type Currency = (typeof CURRENCIES)[number];

/** The browser's choice. A signed-in collector's profile wins over it. */
export const CURRENCY_COOKIE = "currency";
export const CURRENCY_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function isCurrency(value: unknown): value is Currency {
  return CURRENCIES.includes(value as Currency);
}

export function parseCurrency(value: unknown): Currency {
  return isCurrency(value) ? value : "USD";
}
