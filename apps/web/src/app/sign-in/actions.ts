"use server";

import * as Sentry from "@sentry/nextjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { withSignUpMarker, withoutSignUpMarker } from "@/lib/analytics/sign-up-marker";
import { MESSAGES, mapSignInError, normalizeEmail, validateSignIn } from "@/lib/auth";
import { RETURN_COOKIE, safeReturnPath } from "@/lib/return-path";
import { errorCode, getAuth } from "@/lib/auth-server/auth";
import { googleClient } from "@/lib/auth-server/config";
import { clientAddress, signInAttempt, signInSucceeded } from "@/lib/auth-server/limits";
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
    const client = clientAddress(requestHeaders);
    if (!signInAttempt(email, client)) {
      return { status: "error", email, fieldErrors: {}, message: MESSAGES.tooManyAttempts };
    }
    try {
      await getAuth().api.signInEmail({ body: { email, password }, headers: requestHeaders });
      signInSucceeded(email, client);
    } catch (error) {
      const mapped = mapSignInError(errorCode(error));
      if (mapped.kind === "unverified") {
        // The password was right.
        signInSucceeded(email, client);
        return { status: "unverified", email, message: mapped.message };
      }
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
  const wanted = safeReturnPath(formData.get("next")) ?? "/portfolio";
  // A link that carries the marker must not count a returning account.
  const back = withoutSignUpMarker(wanted) ?? wanted;
  let url: string | undefined;
  try {
    const started = await getAuth().api.signInSocial({
      body: {
        provider: "google",
        callbackURL: back,
        // Used instead when the return created the account (SCRUM-151).
        newUserCallbackURL: withSignUpMarker(back),
        errorCallbackURL: "/sign-in?google=failed",
      },
      headers: await headers(),
    });
    url = started.url;
  } catch (error) {
    Sentry.captureException(new Error("google sign-in failed to start"), {
      extra: { name: error instanceof Error ? error.name : undefined },
    });
  }
  redirect(url ?? "/sign-in?google=failed");
}
