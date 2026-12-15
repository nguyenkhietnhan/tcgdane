"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies } from "next/headers";
import {
  MESSAGES,
  type MappedError,
  mapAuthError,
  normalizeEmail,
  validateSignUp,
} from "@/lib/auth";
import {
  RETURN_COOKIE,
  RETURN_COOKIE_MAX_AGE_SECONDS,
  safeReturnPath,
} from "@/lib/return-path";
import { createClient } from "@/lib/supabase/server";
import type { ResendResult, SignUpState } from "./state";

/** Report an unexpected failure without the email, the password or the provider's text. */
function reportUnexpected(where: string, error: { code?: string; status?: number }) {
  Sentry.captureException(new Error(`${where} failed`), {
    extra: { code: error.code, status: error.status },
  });
}

export async function signUp(
  _previous: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");

  const fieldErrors = validateSignUp(email, password);
  if (fieldErrors.email || fieldErrors.password) {
    return { status: "error", email, fieldErrors };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      const mapped: MappedError = mapAuthError(error);
      if (mapped.report) reportUnexpected("sign-up", error);
      return {
        status: "error",
        email,
        fieldErrors: mapped.field ? { [mapped.field]: mapped.message } : {},
        message: mapped.field ? undefined : mapped.message,
      };
    }

    // With email confirmation on, Supabase hides a duplicate: it returns a user
    // with no identities instead of an error.
    if (data.user && data.user.identities?.length === 0) {
      return { status: "error", email, fieldErrors: { email: MESSAGES.emailInUse } };
    }

    // The account exists now, so a cookie problem must not turn this into an error.
    try {
      // Keep the page the visitor came from until they open the verification link.
      const next = safeReturnPath(formData.get("next"));
      // With no valid path, drop an older one so a later verification link goes to the default page.
      const cookieStore = await cookies();
      if (next) {
        cookieStore.set(RETURN_COOKIE, next, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: RETURN_COOKIE_MAX_AGE_SECONDS,
        });
      } else {
        cookieStore.delete(RETURN_COOKIE);
      }
    } catch (cookieError) {
      Sentry.captureException(new Error("sign-up return cookie failed"), {
        extra: { name: cookieError instanceof Error ? cookieError.name : undefined },
      });
    }
    return { status: "check-email", email };
  } catch (error) {
    Sentry.captureException(new Error("sign-up failed unexpectedly"), {
      extra: { name: error instanceof Error ? error.name : undefined },
    });
    return { status: "error", email, fieldErrors: {}, message: MESSAGES.generic };
  }
}

export async function resendVerification(emailInput: string): Promise<ResendResult> {
  const email = normalizeEmail(emailInput);
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) {
      const mapped = mapAuthError(error);
      if (mapped.report) reportUnexpected("resend", error);
      return {
        status: "error",
        message: mapped.message,
        retryAfterSeconds: mapped.retryAfterSeconds,
      };
    }
    return { status: "sent" };
  } catch {
    Sentry.captureException(new Error("resend failed unexpectedly"));
    return { status: "error", message: MESSAGES.generic };
  }
}
