"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { MESSAGES, mapSignInError, normalizeEmail, validateSignIn } from "@/lib/auth";
import { RETURN_COOKIE, safeReturnPath } from "@/lib/return-path";
import { errorCode, getAuth } from "@/lib/auth-server/auth";
import { googleClient } from "@/lib/auth-server/config";
import { signInBlocked, signInFailed, signInSucceeded } from "@/lib/auth-server/limits";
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
    const requestHeaders = await headers();
    const client = requestHeaders.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const key = `${email}|${client}`;
    if (signInBlocked(key)) {
      return { status: "error", email, fieldErrors: {}, message: MESSAGES.tooManyAttempts };
    }
    try {
      await getAuth().api.signInEmail({ body: { email, password }, headers: requestHeaders });
      signInSucceeded(key);
    } catch (error) {
      const mapped = mapSignInError(errorCode(error));
      if (mapped.kind === "unverified") {
        return { status: "unverified", email, message: mapped.message };
      }
      if (mapped.kind === "invalid-credentials") signInFailed(key);
      // No email, password or provider text goes to monitoring.
      if (mapped.kind === "failed" && mapped.report) {
        Sentry.captureException(new Error("sign-in failed"), {
          extra: { code: errorCode(error), name: error instanceof Error ? error.name : undefined },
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
    await getAuth().api.signOut({ headers: await headers() });
  } catch {
    Sentry.captureException(new Error("sign-out failed unexpectedly"));
  }
  redirect("/");
}

export async function signInWithGoogle(formData: FormData) {
  if (!googleClient()) redirect("/sign-in");
  let url: string | undefined;
  try {
    const started = await getAuth().api.signInSocial({
      body: {
        provider: "google",
        callbackURL: safeReturnPath(formData.get("next")) ?? "/portfolio",
        errorCallbackURL: "/sign-in?error=google",
      },
      headers: await headers(),
    });
    url = started.url;
  } catch (error) {
    Sentry.captureException(new Error("google sign-in failed to start"), {
      extra: { name: error instanceof Error ? error.name : undefined },
    });
  }
  redirect(url ?? "/sign-in?error=google");
}
