// Market prices are stored in USD and converted with a daily rate (D1). VND is shown rounded to
// the nearest 1,000.

import type { Currency } from "./currency";

export function usdToVnd(usd: number, usdVnd: number): number {
  return usd * usdVnd;
}

/** Halves round away from zero, so that a loss mirrors a gain. */
export function roundVnd(vnd: number): number {
  const rounded = Math.round(Math.abs(vnd) / 1000) * 1000;
  return vnd < 0 && rounded > 0 ? -rounded : rounded;
}

const usdFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const vndFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatUsd(usd: number): string {
  return usdFormat.format(usd);
}

export function formatVnd(vnd: number): string {
  return `${vndFormat.format(roundVnd(vnd))} ₫`;
}

const sign = (amount: number) => (amount > 0 ? "+" : amount < 0 ? "\u2212" : "");

/**
 * A gain or loss such as "+$4.68 (+23.40%)" (SCRUM-34). Each sign follows its displayed figure, so
 * an amount that rounds to zero has none. No percent when there is none to give.
 */
export function formatGain(gain: { amount: number; percent: number | null }, currency: Currency): string {
  const shown = currency === "VND" ? roundVnd(gain.amount) : Math.round(gain.amount * 100) / 100;
  const amount = sign(shown) + (currency === "VND" ? formatVnd : formatUsd)(Math.abs(shown));
  if (gain.percent === null) return amount;
  const percent = Math.abs(gain.percent).toFixed(2);
  return `${amount} (${sign(Number(percent) * Math.sign(gain.percent))}${percent}%)`;
}

/** Shown wherever market prices are shown in VND (P-03). */
export const CONVERTED_NOTE = "Prices are US market values converted to Vietnamese dong.";
