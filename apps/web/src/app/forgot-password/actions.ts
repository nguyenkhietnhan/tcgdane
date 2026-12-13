"use server";

import * as Sentry from "@sentry/nextjs";
import { MESSAGES, mapAuthError, normalizeEmail, isValidEmail } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ResetRequestState } from "./state";

/** The answer is the same whether or not the email has an account. */
export async function requestReset(
  _previous: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  if (!isValidEmail(email)) {
    return { status: "error", email, message: MESSAGES.invalidEmail };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      const mapped = mapAuthError(error);
      if (mapped.retryAfterSeconds) {
        return {
          status: "error",
          email,
          message: mapped.message,
        };
      }
      if (mapped.report) {
        Sentry.captureException(new Error("password reset request failed"), {
          extra: { code: error.code, status: error.status },
        });
        return { status: "error", email, message: MESSAGES.generic };
      }
    }
    return { status: "sent", email };
  } catch {
    Sentry.captureException(new Error("password reset request failed unexpectedly"));
    return { status: "error", email, message: MESSAGES.generic };
  }
}
