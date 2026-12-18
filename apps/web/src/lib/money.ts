// Market prices are stored in USD and converted with a daily rate (D1). VND is shown rounded to
// the nearest 1,000.

export function usdToVnd(usd: number, usdVnd: number): number {
  return usd * usdVnd;
}

/** Halves round up. For amounts of zero or more. */
export function roundVnd(vnd: number): number {
  return Math.round(vnd / 1000) * 1000;
}

const usdFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const vndFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatUsd(usd: number): string {
  return usdFormat.format(usd);
}

export function formatVnd(vnd: number): string {
  return `${vndFormat.format(roundVnd(vnd))} ₫`;
}

/** Shown wherever market prices are shown in VND (P-03). */
export const CONVERTED_NOTE = "Prices are US market values converted to Vietnamese dong.";
