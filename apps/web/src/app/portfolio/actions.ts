"use server";

import * as Sentry from "@sentry/nextjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-server/session";
import { type Query, withUser } from "@/lib/db";
import { listPortfolios } from "@/lib/portfolio/list";
import { PORTFOLIO_MESSAGES as MESSAGES, parseName } from "@/lib/portfolio/name";
import { withReturnPath } from "@/lib/return-path";

export type PortfolioResult =
  | { status: "ok" }
  | { status: "confirm"; holdings: number }
  | { status: "error"; message: string };

const failure = (message: string): PortfolioResult => ({ status: "error", message });

/**
 * Runs a change for the signed-in collector, in one transaction as that collector. A signed-out
 * caller is sent to sign in. The page is read again only when the list may have changed: after a
 * failure a second failing read would replace the page and lose what was typed.
 */
async function change(run: (query: Query) => Promise<PortfolioResult>): Promise<PortfolioResult> {
  let result: PortfolioResult | null = null;
  try {
    const user = await getSessionUser();
    if (user) result = await withUser(user.id, run);
  } catch (error) {
    const { code } = error as { code?: string };
    // No name or provider text goes to monitoring.
    Sentry.captureException(new Error("portfolio change failed"), {
      extra: { code, name: error instanceof Error ? error.name : undefined },
    });
    result = failure(MESSAGES.failed);
  }
  if (!result) redirect(withReturnPath("/sign-in", "/portfolio"));
  if (result.status === "ok" || (result.status === "error" && result.message === MESSAGES.gone)) {
    revalidatePath("/portfolio");
  }
  return result;
}

function notSaved(): PortfolioResult {
  Sentry.captureException(new Error("portfolio change not saved"));
  return failure(MESSAGES.failed);
}

/** Ids are UUIDs; anything else cannot name a portfolio. */
const isId = (id: unknown): id is string =>
  typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

export async function createPortfolio(value: string): Promise<PortfolioResult> {
  return change(async (query) => {
    const parsed = parseName(value);
    if ("error" in parsed) return failure(parsed.error);
    await query("insert into public.portfolio (name) values ($1)", [parsed.name]);
    return { status: "ok" };
  });
}

export async function renamePortfolio(id: string, value: string): Promise<PortfolioResult> {
  return change(async (query) => {
    const parsed = parseName(value);
    if ("error" in parsed) return failure(parsed.error);
    if (!isId(id)) return failure(MESSAGES.gone);
    const renamed = await query("update public.portfolio set name = $1 where id = $2 returning id", [
      parsed.name,
      id,
    ]);
    if (renamed.length) return { status: "ok" };
    // No row: either it is gone, or row-level security refused (an unverified account).
    const still = (await listPortfolios(query)).some((p) => p.id === id);
    return still ? notSaved() : failure(MESSAGES.gone);
  });
}

/** What `delete_portfolio` returns (specs/SCRUM-87-delete-portfolio-atomic/contracts). */
type Deletion = { status: "deleted" | "gone" | "default" | "refused" | "confirm"; holdings?: number };

/**
 * `confirmed` is the number of holdings the collector has agreed to delete with it. The database
 * compares it and deletes in one step, so a holding saved meanwhile is never removed unasked.
 */
export async function deletePortfolio(id: string, confirmed = 0): Promise<PortfolioResult> {
  return change(async (query) => {
    if (!isId(id)) return failure(MESSAGES.gone);
    // A direct request can send anything: only a whole number confirms holdings.
    const agreed = Number.isInteger(confirmed) ? Math.min(Math.max(confirmed, 0), 2 ** 31 - 1) : 0;
    const [row] = await query<{ result: Deletion }>("select public.delete_portfolio($1, $2) as result", [
      id,
      agreed,
    ]);
    switch (row.result.status) {
      case "deleted":
        return { status: "ok" };
      case "confirm":
        return { status: "confirm", holdings: row.result.holdings ?? 0 };
      case "gone":
        return failure(MESSAGES.gone);
      case "default":
        return failure(MESSAGES.isDefault);
      default:
        return notSaved();
    }
  });
}
