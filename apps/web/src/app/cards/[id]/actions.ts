"use server";

import * as Sentry from "@sentry/nextjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseCardId } from "@/lib/browse/card";
import { getSessionUser } from "@/lib/auth-server/session";
import { type Query, withUser } from "@/lib/db";
import { usdVndRate } from "@/lib/fx/rate";
import { addHolding as save } from "@/lib/portfolio/add";
import {
  type Condition,
  CONDITIONS,
  convertCost,
  type HoldingErrors,
  type HoldingInput,
  HOLDING_MESSAGES,
  parseHolding,
} from "@/lib/portfolio/holding";
import { listPortfolios } from "@/lib/portfolio/list";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";
import { quickAddInput } from "@/lib/portfolio/quick-add";
import { withReturnPath } from "@/lib/return-path";

export type AddHoldingResult =
  | { status: "added" | "merged" }
  | { status: "error"; message?: string; errors?: HoldingErrors };

const failure = (message: string): AddHoldingResult => ({ status: "error", message });

const isId = (id: unknown): id is string =>
  typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

function notSaved(code?: string): AddHoldingResult {
  // No amount or name goes to monitoring.
  Sentry.captureException(new Error("holding not saved"), { extra: { code } });
  return failure(PORTFOLIO_MESSAGES.failed);
}

/** Adds copies of one of this card's variants to one of the collector's portfolios (SCRUM-31). */
export async function addHolding(cardId: number, input: HoldingInput): Promise<AddHoldingResult> {
  const id = parseCardId(String(cardId));
  let result: AddHoldingResult | null = null;
  try {
    const user = await getSessionUser();
    if (user) {
      if (!user.verified) return failure(HOLDING_MESSAGES.unverified);
      result = await withUser(user.id, (query) => add(query, id, input));
    }
  } catch (error) {
    result = notSaved((error as { code?: string }).code);
  }
  if (!result) redirect(withReturnPath("/sign-in", id === null ? "/portfolio" : `/cards/${id}`));
  // "Gone" refreshes too, so that the list of portfolios is read again.
  if (result.status !== "error" || result.message === PORTFOLIO_MESSAGES.gone) {
    revalidatePath("/portfolio", "layout");
  }
  return result;
}

async function add(
  query: Query,
  cardId: number | null,
  input: HoldingInput,
): Promise<AddHoldingResult> {
  const parsed = parseHolding(input, new Date());
  if ("errors" in parsed) return { status: "error", errors: parsed.errors };
  if (!isId(input.portfolioId)) return failure(PORTFOLIO_MESSAGES.gone);

  const variantId = parseCardId(String(input.variantId));
  if (cardId === null || variantId === null) return failure(HOLDING_MESSAGES.variant);
  const [variant] = await query<{ grade_company: string | null }>(
    `select v.grade_company
       from public.variant v
       join public.product p on p.id = v.product_id
      where v.id = $1 and v.product_id = $2 and p.type = 'card'`,
    [variantId, cardId],
  );
  if (!variant) return failure(HOLDING_MESSAGES.variant);

  let condition: Condition | null = null;
  if (variant.grade_company === null) {
    const chosen = CONDITIONS.find((c) => c === input.condition);
    if (!chosen) return failure(HOLDING_MESSAGES.condition);
    condition = chosen;
  }

  const { quantity, purchaseDate, cost } = parsed.values;
  let converted = null;
  if (cost) {
    const rate = await usdVndRate(query, purchaseDate);
    if (rate === null) return { status: "error", errors: { cost: HOLDING_MESSAGES.noRate } };
    converted = convertCost(cost, rate);
  }

  const added = await save(query, {
    portfolioId: input.portfolioId,
    variantId,
    condition,
    quantity,
    purchaseDate,
    cost: converted,
  });
  switch (added.status) {
    case "added":
    case "merged":
      return { status: added.status };
    case "gone":
      return failure(PORTFOLIO_MESSAGES.gone);
    case "too_many":
      return { status: "error", errors: { quantity: HOLDING_MESSAGES.tooMany } };
    default:
      return notSaved();
  }
}

export type QuickAddResult =
  | { status: "added"; portfolio: string }
  | { status: "signed_out" }
  | { status: "no_portfolio" }
  | { status: "error"; message: string };

/** The tile's `+`: adds one copy to the collector's default portfolio (SCRUM-136). */
export async function quickAdd(cardId: number, variantId: number, today: string): Promise<QuickAddResult> {
  let portfolio;
  try {
    const user = await getSessionUser();
    if (!user) return { status: "signed_out" };
    [portfolio] = await withUser(user.id, listPortfolios);
  } catch (error) {
    Sentry.captureException(error);
    return { status: "error", message: PORTFOLIO_MESSAGES.failed };
  }
  if (!portfolio?.isDefault) return { status: "no_portfolio" };

  // The same action as the add form, so verification, ownership and merging are its own (D19).
  const result = await addHolding(cardId, quickAddInput(portfolio.id, variantId, today));
  if (result.status !== "error") return { status: "added", portfolio: portfolio.name };
  const message = result.message ?? Object.values(result.errors ?? {})[0];
  return { status: "error", message: message ?? PORTFOLIO_MESSAGES.failed };
}
