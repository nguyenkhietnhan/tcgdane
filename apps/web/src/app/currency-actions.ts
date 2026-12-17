"use server";

import * as Sentry from "@sentry/nextjs";
import { isAuthSessionMissingError } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { CURRENCY_COOKIE, CURRENCY_COOKIE_MAX_AGE_SECONDS, isCurrency } from "@/lib/currency";
import { createClient } from "@/lib/supabase/server";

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
    const supabase = await createClient();
    const { data, error: authError } = await supabase.auth.getUser();
    if (!data.user) {
      // No session is the ordinary signed-out case. Anything else means a save was lost.
      if (authError && !isAuthSessionMissingError(authError)) {
        Sentry.captureException(new Error("currency save failed"), {
          extra: { code: authError.code, status: authError.status },
        });
      }
      return;
    }
    // Row-level security refuses silently (no row), for example for an unverified account.
    const { data: rows, error } = await supabase
      .from("profile")
      .update({ currency: value })
      .eq("user_id", data.user.id)
      .select("user_id");
    if (error || !rows?.length) {
      Sentry.captureException(new Error("currency save failed"), {
        extra: { code: error?.code },
      });
    }
  } catch (error) {
    Sentry.captureException(new Error("currency save failed unexpectedly"), {
      extra: { name: error instanceof Error ? error.name : undefined },
    });
  }
}
