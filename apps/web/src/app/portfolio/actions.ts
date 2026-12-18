"use server";

import * as Sentry from "@sentry/nextjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAuthServiceFailure } from "@/lib/portfolio/auth";
import { listPortfolios } from "@/lib/portfolio/list";
import { PORTFOLIO_MESSAGES as MESSAGES, parseName } from "@/lib/portfolio/name";
import { withReturnPath } from "@/lib/return-path";
import { createClient } from "@/lib/supabase/server";

export type PortfolioResult =
  | { status: "ok" }
  | { status: "confirm"; holdings: number }
  | { status: "error"; message: string };

type Client = Awaited<ReturnType<typeof createClient>>;

const failure = (message: string): PortfolioResult => ({ status: "error", message });

/**
 * Runs a change for the signed-in collector. A signed-out caller is sent to sign in. The page is
 * read again only when the list may have changed: after a failure a second failing read would
 * replace the page and lose what was typed.
 */
async function change(run: (supabase: Client) => Promise<PortfolioResult>): Promise<PortfolioResult> {
  let result: PortfolioResult | null = null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (data.user) result = await run(supabase);
    else if (isAuthServiceFailure(error)) result = notSaved((error as { code?: string }).code);
  } catch (error) {
    // No name or provider text goes to monitoring.
    Sentry.captureException(new Error("portfolio change failed"), {
      extra: { name: error instanceof Error ? error.name : undefined },
    });
    result = failure(MESSAGES.failed);
  }
  if (!result) redirect(withReturnPath("/sign-in", "/portfolio"));
  if (result.status === "ok" || (result.status === "error" && result.message === MESSAGES.gone)) {
    revalidatePath("/portfolio");
  }
  return result;
}

function notSaved(code?: string): PortfolioResult {
  Sentry.captureException(new Error("portfolio change not saved"), { extra: { code } });
  return failure(MESSAGES.failed);
}

/** Ids are UUIDs; anything else cannot name a portfolio. */
const isId = (id: unknown): id is string =>
  typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

export async function createPortfolio(value: string): Promise<PortfolioResult> {
  return change(async (supabase) => {
    const parsed = parseName(value);
    if ("error" in parsed) return failure(parsed.error);
    const { error } = await supabase.from("portfolio").insert({ name: parsed.name });
    return error ? notSaved(error.code) : { status: "ok" };
  });
}

export async function renamePortfolio(id: string, value: string): Promise<PortfolioResult> {
  return change(async (supabase) => {
    const parsed = parseName(value);
    if ("error" in parsed) return failure(parsed.error);
    if (!isId(id)) return failure(MESSAGES.gone);
    const { data, error } = await supabase
      .from("portfolio")
      .update({ name: parsed.name })
      .eq("id", id)
      .select("id");
    if (error) return notSaved(error.code);
    if (data.length) return { status: "ok" };
    // No row: either it is gone, or row-level security refused (an unverified account).
    const still = (await listPortfolios(supabase)).some((p) => p.id === id);
    return still ? notSaved() : failure(MESSAGES.gone);
  });
}

/** What `delete_portfolio` returns (specs/SCRUM-87-delete-portfolio-atomic/contracts). */
type Deletion = { status: "deleted" | "gone" | "default" | "refused" | "confirm"; holdings?: number };

/** PostgREST's code for a function the database does not have. */
const NO_FUNCTION = "PGRST202";

/**
 * `confirmed` is the number of holdings the collector has agreed to delete with it. The database
 * compares it and deletes in one step, so a holding saved meanwhile is never removed unasked.
 */
export async function deletePortfolio(id: string, confirmed = 0): Promise<PortfolioResult> {
  return change(async (supabase) => {
    if (!isId(id)) return failure(MESSAGES.gone);
    // A direct request can send anything: only a whole number confirms holdings.
    const agreed = Number.isInteger(confirmed) ? Math.min(Math.max(confirmed, 0), 2 ** 31 - 1) : 0;
    const { data, error } = await supabase.rpc("delete_portfolio", {
      p_id: id,
      p_confirmed: agreed,
    });
    if (error) {
      return error.code === NO_FUNCTION
        ? deleteInTwoSteps(supabase, id, agreed)
        : notSaved(error.code);
    }
    const result = data as Deletion;
    switch (result.status) {
      case "deleted":
        return { status: "ok" };
      case "confirm":
        return { status: "confirm", holdings: result.holdings ?? 0 };
      case "gone":
        return failure(MESSAGES.gone);
      case "default":
        return failure(MESSAGES.isDefault);
      default:
        return notSaved();
    }
  });
}

/**
 * For a database without the SCRUM-87 migration: count, then delete. A holding saved between the
 * two is deleted unasked, so this goes once every database has the function.
 */
async function deleteInTwoSteps(
  supabase: Client,
  id: string,
  confirmed: number,
): Promise<PortfolioResult> {
  const portfolio = (await listPortfolios(supabase)).find((p) => p.id === id);
  if (!portfolio) return failure(MESSAGES.gone);
  if (portfolio.isDefault) return failure(MESSAGES.isDefault);
  if (portfolio.holdings > confirmed) {
    return { status: "confirm", holdings: portfolio.holdings };
  }
  const { data, error } = await supabase.from("portfolio").delete().eq("id", id).select("id");
  if (error) return notSaved(error.code);
  if (data.length) return { status: "ok" };
  const still = (await listPortfolios(supabase)).some((p) => p.id === id);
  return still ? notSaved() : failure(MESSAGES.gone);
}
