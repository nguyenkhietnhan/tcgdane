/** Holding rules (SCRUM-31): input limits, conversion at a rate (D19) and the portfolio total. */

import type { Currency } from "@/lib/currency";
import { isCurrency } from "@/lib/currency";

export const CONDITIONS = ["NM", "LP", "MP", "HP", "DMG"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const QUANTITY_MAX = 100_000;
export const COST_MAX: Record<Currency, number> = { USD: 1_000_000, VND: 25_000_000_000 };
export const FIRST_DATE = "1996-01-01";

export const HOLDING_MESSAGES = {
  quantity: "Enter a whole number from 1 to 100,000.",
  costUsd: "Enter an amount from 0 to 1,000,000 with at most 2 decimals, without commas.",
  costVnd: "Enter a whole number of dong from 0 to 25,000,000,000, without commas.",
  date: "Enter a date from 1 January 1996 to today.",
  condition: "Choose a condition.",
  noRate: "No exchange rate is stored, so a cost cannot be saved. Clear the cost to save without it.",
  noPriceRate: "No exchange rate is stored, so a manual price cannot be saved. Clear the price to save without it.",
  unverified: "Verify your email before adding cards.",
  unverifiedChange: "Verify your email before changing your holdings.",
  variant: "That variant is not part of this card.",
  tooMany: "One holding can have at most 100,000 copies.",
  gone: "This holding no longer exists.",
  notEdited: "This holding changed, so nothing was saved. Its current values are shown.",
  notRemoved: "This holding changed, so it was not removed. Its current values are shown.",
};

/** What the form sends. Everything is text, and a direct request can send anything. */
export type HoldingInput = {
  portfolioId: string;
  variantId: string;
  condition: string;
  quantity: string;
  purchaseDate: string;
  /** The sender's own date, so that a collector ahead of UTC can choose their today. */
  today: string;
  cost: string;
  costCurrency: string;
};

export type HoldingErrors = { quantity?: string; cost?: string; price?: string; date?: string };

export type HoldingValues = {
  quantity: number;
  purchaseDate: string;
  cost: { amount: number; currency: Currency } | null;
};

/** A real calendar day written "YYYY-MM-DD". */
function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/** The latest purchase date accepted: the sender's today, but never past today in UTC+14. */
function latestDate(today: string, now: Date): string {
  const furthest = new Date(now.getTime() + 14 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return isDate(today) && today < furthest ? today : furthest;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

function parseQuantity(value: unknown, errors: HoldingErrors): number {
  const quantityText = text(value);
  const quantity = /^\d+$/.test(quantityText) ? Number(quantityText) : 0;
  if (quantity < 1 || quantity > QUANTITY_MAX) errors.quantity = HOLDING_MESSAGES.quantity;
  return quantity;
}

/** A cost or manual price per unit. Empty text is no amount. */
function parseAmount(
  value: unknown,
  entered: string,
  field: "cost" | "price",
  errors: HoldingErrors,
): HoldingValues["cost"] {
  const amountText = text(value);
  if (amountText === "") return null;
  const currency = isCurrency(entered) ? entered : null;
  const pattern = currency === "VND" ? /^\d+$/ : /^\d+(\.\d{1,2})?$/;
  const amount = pattern.test(amountText) ? Number(amountText) : Number.NaN;
  if (currency && amount <= COST_MAX[currency]) return { amount, currency };
  errors[field] = currency === "VND" ? HOLDING_MESSAGES.costVnd : HOLDING_MESSAGES.costUsd;
  return null;
}

export function parseHolding(input: HoldingInput, now: Date): { values: HoldingValues } | { errors: HoldingErrors } {
  const errors: HoldingErrors = {};

  const quantity = parseQuantity(input.quantity, errors);

  const purchaseDate = text(input.purchaseDate);
  if (!isDate(purchaseDate) || purchaseDate < FIRST_DATE || purchaseDate > latestDate(text(input.today), now)) {
    errors.date = HOLDING_MESSAGES.date;
  }

  const cost = parseAmount(input.cost, input.costCurrency, "cost", errors);

  return Object.keys(errors).length > 0 ? { errors } : { values: { quantity, purchaseDate, cost } };
}

/** What the edit form sends (SCRUM-32, SCRUM-36). An empty price is no manual price. */
export type EditInput = {
  quantity: string;
  condition: string;
  cost: string;
  costCurrency: string;
  price: string;
  priceCurrency: string;
};

export function parseEdit(
  input: EditInput,
): { values: Pick<HoldingValues, "quantity" | "cost"> & { price: HoldingValues["cost"] } } | { errors: HoldingErrors } {
  const errors: HoldingErrors = {};
  const quantity = parseQuantity(input.quantity, errors);
  const cost = parseAmount(input.cost, input.costCurrency, "cost", errors);
  const price = parseAmount(input.price, input.priceCurrency, "price", errors);
  return Object.keys(errors).length > 0 ? { errors } : { values: { quantity, cost, price } };
}

const cents = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

export type Cost = { usd: number; vnd: number; currency: Currency };

/** Both amounts of a cost, the entered one as typed and the other at `usdVnd` (VND for one USD). */
export function convertCost(cost: { amount: number; currency: Currency }, usdVnd: number): Cost {
  const { amount, currency } = cost;
  return currency === "USD"
    ? { usd: amount, vnd: cents(amount * usdVnd), currency }
    : { usd: cents(amount / usdVnd), vnd: amount, currency };
}

/**
 * The market value in USD: price times quantity, summed. A holding without a price counts as zero
 * and is counted in `unpriced`. A holding with a manual price is left out of both (SCRUM-36).
 */
export function marketTotal(holdings: { quantity: number; priceUsd: number | null; override?: Cost | null }[]) {
  let cents = 0;
  let unpriced = 0;
  for (const { quantity, priceUsd, override } of holdings) {
    if (override) continue;
    // Whole cents, so that many small prices add up exactly.
    if (priceUsd === null) unpriced += 1;
    else cents += Math.round(priceUsd * 100) * quantity;
  }
  return { usd: cents / 100, unpriced };
}
