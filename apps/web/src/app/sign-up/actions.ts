"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies, headers } from "next/headers";
import {
  MESSAGES,
  isValidEmail,
  mapAuthError,
  normalizeEmail,
  resendWaitMessage,
  validateSignUp,
} from "@/lib/auth";
import { errorCode, getAuth } from "@/lib/auth-server/auth";
import { appUrl } from "@/lib/auth-server/config";
import { emailInUse, verifiedEmail } from "@/lib/auth-server/db";
import { clientAddress, emailWaitSeconds, mailRequestAllowed } from "@/lib/auth-server/limits";
import { reportMailFailure, sendAlreadyVerifiedMail } from "@/lib/auth-server/mail";
import {
  RETURN_COOKIE,
  RETURN_COOKIE_MAX_AGE_SECONDS,
  safeReturnPath,
} from "@/lib/return-path";
import type { ResendResult, SignUpState } from "./state";

/** The library's own minimum for a signed-out resend. As there, a slow or failed send can still differ. */
const RESEND_MINIMUM_MS = 500;

async function sendAlreadyVerified(email: string): Promise<void> {
  const minimum = new Promise((resolve) => setTimeout(resolve, RESEND_MINIMUM_MS));
  try {
    await sendAlreadyVerifiedMail(email, `${appUrl()}/sign-in`);
  } catch (error) {
    reportMailFailure(error);
    throw error;
  } finally {
    await minimum;
  }
}

/** Report an unexpected failure without the email, the password or the provider's text. */
function reportUnexpected(where: string, error: unknown) {
  Sentry.captureException(new Error(`${where} failed`), {
    extra: { code: errorCode(error), name: error instanceof Error ? error.name : undefined },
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
    const requestHeaders = await headers();
    if (!mailRequestAllowed(clientAddress(requestHeaders))) {
      return { status: "error", email, fieldErrors: {}, message: MESSAGES.tooManyAttempts };
    }
    if (await emailInUse(email)) {
      return { status: "error", email, fieldErrors: { email: MESSAGES.emailInUse } };
    }
    try {
      // Email accounts have no name; the menu shows the email.
      await getAuth().api.signUpEmail({ body: { name: "", email, password }, headers: requestHeaders });
    } catch (error) {
      const mapped = mapAuthError(errorCode(error));
      if (mapped.report) reportUnexpected("sign-up", error);
      return {
        status: "error",
        email,
        fieldErrors: mapped.field ? { [mapped.field]: mapped.message } : {},
        message: mapped.field ? undefined : mapped.message,
      };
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
    // Sent from here, not by the library on sign-up, which would hide a failure.
    try {
      await getAuth().api.sendVerificationEmail({ body: { email } });
    } catch (error) {
      reportUnexpected("sign-up email", error);
      return { status: "error", email, fieldErrors: {}, message: MESSAGES.verifyNotSent };
    }
    // The email just went out, so a resend has to wait.
    emailWaitSeconds("verify", email);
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
  if (!isValidEmail(email)) return { status: "error", message: MESSAGES.invalidEmail };
  if (!mailRequestAllowed(clientAddress(await headers()))) {
    return { status: "error", message: MESSAGES.tooManyAttempts };
  }
  const wait = emailWaitSeconds("verify", email);
  if (wait) return { status: "error", message: resendWaitMessage(wait), retryAfterSeconds: wait };
  try {
    const verified = await verifiedEmail(email);
    if (verified) await sendAlreadyVerified(verified);
    else await getAuth().api.sendVerificationEmail({ body: { email } });
    return { status: "sent" };
  } catch (error) {
    reportUnexpected("resend", error);
    return { status: "error", message: MESSAGES.generic };
  }
}
