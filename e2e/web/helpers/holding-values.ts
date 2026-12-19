/** Priced variants and saved costs for the value and gain/loss tests (SCRUM-34). */
import { daysAgo } from "./dates";

/** A variant whose market price is `usd`. */
export const priced = (usd: number) => ({
  finish: "Normal",
  checks: [{ date: daysAgo(1) }],
  price: { date: daysAgo(10), usd },
});

/** The columns of a saved cost per unit. */
export const costOf = (usd: number, vnd = usd * 25_000, currency: "USD" | "VND" = "USD") => ({
  cost_usd: usd,
  cost_vnd: vnd,
  cost_currency: currency,
});
