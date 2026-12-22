"use server";

import * as Sentry from "@sentry/nextjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUsdVndRate } from "@/lib/fx/rate-supabase";
import { isAuthServiceFailure } from "@/lib/portfolio/auth";
import { deleteHolding, type Edit, type Shown, type Target, updateHolding, type Written } from "@/lib/portfolio/change";
import {
  CONDITIONS,
  type Cost,
  convertCost,
  type EditInput,
  HOLDING_MESSAGES,
  type HoldingErrors,
  parseEdit,
} from "@/lib/portfolio/holding";
import { PORTFOLIO_MESSAGES } from "@/lib/portfolio/name";
import { withReturnPath } from "@/lib/return-path";
import { createClient } from "@/lib/supabase/server";

export type HoldingResult =
  | { status: Written }
  | { status: "error"; errors?: HoldingErrors; message?: string };

type Client = Awaited<ReturnType<typeof createClient>>;

const failure = (message: string): HoldingResult => ({ status: "error", message });

const isId = (id: unknown): id is string =>
  typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

function notSaved(code?: string): HoldingResult {
  // No amount or name goes to monitoring.
  Sentry.captureException(new Error("holding not changed"), { extra: { code } });
  return failure(PORTFOLIO_MESSAGES.failed);
}

/**
 * Runs a change for the signed-in, verified collector. A signed-out caller is sent to sign in. The
 * page is read again when what it shows may be out of date, not after a refusal or a failure.
 */
async function change(
  portfolioId: string,
  holdingId: string,
  run: (supabase: Client) => Promise<HoldingResult>,
): Promise<HoldingResult> {
  let result: HoldingResult | null = null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (data.user) {
      if (!data.user.email_confirmed_at) return failure(HOLDING_MESSAGES.unverifiedChange);
      result = isId(portfolioId) && isId(holdingId) ? await run(supabase) : { status: "gone" };
    } else if (isAuthServiceFailure(error)) {
      result = notSaved((error as { code?: string }).code);
    }
  } catch (error) {
    result = notSaved((error as { code?: string }).code);
  }
  if (!result) {
    redirect(withReturnPath("/sign-in", isId(portfolioId) ? `/portfolio/${portfolioId}` : "/portfolio"));
  }
  if (result.status !== "error") revalidatePath("/portfolio", "layout");
  return result;
}

type Entered = { amount: number; currency: Cost["currency"] } | null;

/** Whether what was typed is what the collector was shown, so that nothing is converted again. */
function isUnchanged(entered: Entered, before: Cost | null | undefined): boolean {
  if (!entered) return !before;
  if (!before || entered.currency !== before.currency) return false;
  return entered.amount === (entered.currency === "USD" ? before.usd : before.vnd);
}

/**
 * Changes a holding's quantity, condition, cost (SCRUM-32) and manual price (SCRUM-36). `shown` is
 * the holding as the collector saw it. A changed cost is converted at the purchase date's rate, a
 * changed price at today's (D19).
 */
export async function editHolding(
  portfolioId: string,
  holdingId: string,
  shown: Shown,
  input: EditInput,
): Promise<HoldingResult> {
  return change(portfolioId, holdingId, async (supabase) => {
    const stored = await supabase
      .from("holding")
      .select("condition, purchase_date")
      .eq("id", holdingId)
      .eq("portfolio_id", portfolioId)
      .maybeSingle();
    if (stored.error) return notSaved(stored.error.code);
    if (!stored.data) return { status: "gone" };
    const row = stored.data as { condition: string | null; purchase_date: string };

    const parsed = parseEdit(input);
    if ("errors" in parsed) return { status: "error", errors: parsed.errors };
    const { quantity, cost, price } = parsed.values;

    const edit: Edit = { quantity };
    // A stored null is a graded card or sealed product, which has no condition. An unchanged one is
    // not written: the database checks a written condition against the card as it is today, which a
    // catalog correction may have made sealed or graded since.
    if (row.condition !== null) {
      const chosen = CONDITIONS.find((c) => c === input.condition);
      if (!chosen) return failure(HOLDING_MESSAGES.condition);
      if (chosen !== row.condition) edit.condition = chosen;
    }
    if (!isUnchanged(cost, shown.cost)) {
      let converted = null;
      if (cost) {
        const rate = await getUsdVndRate(supabase, row.purchase_date);
        if (rate === null) return { status: "error", errors: { cost: HOLDING_MESSAGES.noRate } };
        converted = convertCost(cost, rate);
      }
      edit.cost_usd = converted?.usd ?? null;
      edit.cost_vnd = converted?.vnd ?? null;
      edit.cost_currency = converted?.currency ?? null;
    }
    if (!isUnchanged(price, shown.override)) {
      let converted = null;
      if (price) {
        const rate = await getUsdVndRate(supabase, new Date().toISOString().slice(0, 10));
        if (rate === null) return { status: "error", errors: { price: HOLDING_MESSAGES.noPriceRate } };
        converted = convertCost(price, rate);
      }
      edit.override_usd = converted?.usd ?? null;
      edit.override_vnd = converted?.vnd ?? null;
      edit.override_currency = converted?.currency ?? null;
    }
    return { status: await updateHolding(supabase, { portfolioId, holdingId, shown }, edit) };
  });
}

/** Removes a holding the collector has confirmed (SCRUM-32). */
export async function removeHolding(portfolioId: string, holdingId: string, shown: Shown): Promise<HoldingResult> {
  const target: Target = { portfolioId, holdingId, shown };
  return change(portfolioId, holdingId, async (supabase) => ({ status: await deleteHolding(supabase, target) }));
}
