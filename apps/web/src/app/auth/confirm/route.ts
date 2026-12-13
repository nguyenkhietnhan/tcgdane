import * as Sentry from "@sentry/nextjs";
import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { RESET_COOKIE, RESET_COOKIE_MAX_AGE_SECONDS } from "@/lib/reset-cookie";
import { createClient } from "@/lib/supabase/server";

const TYPES: readonly EmailOtpType[] = ["signup", "email", "recovery"];

/** The link in the verification and reset emails: checks the token and starts the session. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  // Fixed targets only: nothing from the link decides where the user goes.
  const isReset = type === "recovery";
  const failed = new URL(isReset ? "/forgot-password?error=link" : "/sign-up?error=link", request.url);

  if (!tokenHash || !type || !TYPES.includes(type)) {
    return NextResponse.redirect(failed);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return NextResponse.redirect(failed);
  } catch {
    Sentry.captureException(new Error("email link verification failed unexpectedly"));
    return NextResponse.redirect(failed);
  }

  if (isReset) {
    const response = NextResponse.redirect(new URL("/reset-password", request.url));
    response.cookies.set(RESET_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: RESET_COOKIE_MAX_AGE_SECONDS,
    });
    return response;
  }
  return NextResponse.redirect(new URL("/?verified=1", request.url));
}
