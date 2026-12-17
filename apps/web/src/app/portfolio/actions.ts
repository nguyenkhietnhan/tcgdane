"use server";

import * as Sentry from "@sentry/nextjs";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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
    // No session, or a refused one (4xx), is signed out. Anything else is the service failing.
    else if (error && !isAuthSessionMissingError(error) && !(error.status! >= 400 && error.status! < 500)) {
      result = notSaved(error.code);
    }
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
const isId = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id);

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

/** `confirmed` is the number of holdings the collector has agreed to delete with it. */
export async function deletePortfolio(id: string, confirmed = 0): Promise<PortfolioResult> {
  return change(async (supabase) => {
    const portfolio = (await listPortfolios(supabase)).find((p) => p.id === id);
    if (!portfolio) return failure(MESSAGES.gone);
    if (portfolio.isDefault) return failure(MESSAGES.isDefault);
    if (portfolio.holdings > confirmed) {
      return { status: "confirm", holdings: portfolio.holdings };
    }
    const { data, error } = await supabase.from("portfolio").delete().eq("id", id).select("id");
    if (error) return notSaved(error.code);
    return data.length ? { status: "ok" } : notSaved();
  });
}
