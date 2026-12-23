"use server";

import * as Sentry from "@sentry/nextjs";
import { headers } from "next/headers";
import { MESSAGES, isValidEmail, normalizeEmail, resendWaitMessage } from "@/lib/auth";
import { errorCode, getAuth } from "@/lib/auth-server/auth";
import { clientAddress, emailWaitSeconds, mailRequestAllowed } from "@/lib/auth-server/limits";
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

  if (!mailRequestAllowed(clientAddress(await headers()))) {
    return { status: "error", email, message: MESSAGES.tooManyAttempts };
  }

  // The limit counts unknown addresses too, so it tells nothing about who has an account.
  const wait = emailWaitSeconds("reset", email);
  if (wait) return { status: "error", email, message: resendWaitMessage(wait) };

  try {
    await getAuth().api.requestPasswordReset({ body: { email } });
    return { status: "sent", email };
  } catch (error) {
    Sentry.captureException(new Error("password reset request failed"), {
      extra: { code: errorCode(error), name: error instanceof Error ? error.name : undefined },
    });
    return { status: "error", email, message: MESSAGES.generic };
  }
}
