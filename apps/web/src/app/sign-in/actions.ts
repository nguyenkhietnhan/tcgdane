"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { MESSAGES, mapSignInError, normalizeEmail, validateSignIn } from "@/lib/auth";
import { RETURN_COOKIE, safeReturnPath } from "@/lib/return-path";
import { createClient } from "@/lib/supabase/server";
import type { SignInState } from "./state";

export async function signIn(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");

  const fieldErrors = validateSignIn(email, password);
  if (fieldErrors.email || fieldErrors.password) {
    return { status: "error", email, fieldErrors };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      const mapped = mapSignInError(error);
      if (mapped.kind === "unverified") {
        return { status: "unverified", email, message: mapped.message };
      }
      // No email, password or provider text goes to monitoring.
      if (mapped.kind === "failed" && mapped.report) {
        Sentry.captureException(new Error("sign-in failed"), {
          extra: { code: error.code, status: error.status },
        });
      }
      return { status: "error", email, fieldErrors: {}, message: mapped.message };
    }
  } catch (error) {
    Sentry.captureException(new Error("sign-in failed unexpectedly"), {
      extra: { name: error instanceof Error ? error.name : undefined },
    });
    return { status: "error", email, fieldErrors: {}, message: MESSAGES.generic };
  }

  // Signed in: an older return path saved at sign-up is no longer needed.
  try {
    (await cookies()).delete(RETURN_COOKIE);
  } catch (cookieError) {
    // Already signed in: a cookie problem must not stop the redirect.
    Sentry.captureException(new Error("sign-in return cookie failed"), {
      extra: { name: cookieError instanceof Error ? cookieError.name : undefined },
    });
  }
  redirect(safeReturnPath(formData.get("next")) ?? "/portfolio");
}

export async function signOut() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    Sentry.captureException(new Error("sign-out failed unexpectedly"));
  }
  redirect("/");
}
