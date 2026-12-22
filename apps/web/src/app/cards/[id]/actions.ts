"use server";

import * as Sentry from "@sentry/nextjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { parseCardId } from "@/lib/browse/card";
import { getUsdVndRate } from "@/lib/fx/rate-supabase";
import { addHolding as save } from "@/lib/portfolio/add";
import { isAuthServiceFailure } from "@/lib/portfolio/auth";
import {
  type Condition,
  CONDITIONS,
  convertCost,
  type HoldingErrors,
  type HoldingInput,
  HOLDING_MESSAGES,
  parseHolding,
} from "@/lib/portfolio/holding";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";
import { withReturnPath } from "@/lib/return-path";
import { createClient } from "@/lib/supabase/server";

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
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (data.user) {
      if (!data.user.email_confirmed_at) return failure(HOLDING_MESSAGES.unverified);
      result = await add(supabase, id, input);
    } else if (isAuthServiceFailure(error)) {
      result = notSaved((error as { code?: string }).code);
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
  supabase: Awaited<ReturnType<typeof createClient>>,
  cardId: number | null,
  input: HoldingInput,
): Promise<AddHoldingResult> {
  const parsed = parseHolding(input, new Date());
  if ("errors" in parsed) return { status: "error", errors: parsed.errors };
  if (!isId(input.portfolioId)) return failure(PORTFOLIO_MESSAGES.gone);

  const variantId = parseCardId(String(input.variantId));
  if (cardId === null || variantId === null) return failure(HOLDING_MESSAGES.variant);
  const variant = await supabase
    .from("variant")
    .select("grade_company, product!inner(type)")
    .eq("id", variantId)
    .eq("product_id", cardId)
    .eq("product.type", "card")
    .maybeSingle();
  if (variant.error) return notSaved(variant.error.code);
  if (!variant.data) return failure(HOLDING_MESSAGES.variant);

  let condition: Condition | null = null;
  if ((variant.data as { grade_company: string | null }).grade_company === null) {
    const chosen = CONDITIONS.find((c) => c === input.condition);
    if (!chosen) return failure(HOLDING_MESSAGES.condition);
    condition = chosen;
  }

  const { quantity, purchaseDate, cost } = parsed.values;
  let converted = null;
  if (cost) {
    const rate = await getUsdVndRate(supabase, purchaseDate);
    if (rate === null) return { status: "error", errors: { cost: HOLDING_MESSAGES.noRate } };
    converted = convertCost(cost, rate);
  }

  const added = await save(supabase, {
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
