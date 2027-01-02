"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies } from "next/headers";
import { getSessionUser } from "@/lib/auth-server/session";
import { CURRENCY_COOKIE, CURRENCY_COOKIE_MAX_AGE_SECONDS, isCurrency } from "@/lib/currency";
import { withUser } from "@/lib/db";

/**
 * Saves the choice in the browser and, for a signed-in collector, on the profile. Setting the
 * cookie makes Next.js render the page again, so a failed profile save shows the saved value.
 */
export async function setCurrency(value: string): Promise<void> {
  if (!isCurrency(value)) return;
  (await cookies()).set(CURRENCY_COOKIE, value, {
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CURRENCY_COOKIE_MAX_AGE_SECONDS,
  });

  try {
    const user = await getSessionUser();
    if (!user) return;
    // Row-level security refuses silently (no row), for example for an unverified account.
    const rows = await withUser(user.id, (query) =>
      query("update public.profile set currency = $1 where user_id = $2 returning user_id", [value, user.id]),
    );
    if (!rows.length) Sentry.captureException(new Error("currency save failed"));
  } catch (error) {
    const { code } = error as { code?: string };
    Sentry.captureException(new Error("currency save failed"), { extra: { code } });
  }
}
