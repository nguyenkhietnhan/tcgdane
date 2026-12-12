import * as Sentry from "@sentry/nextjs";
import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const TYPES: readonly EmailOtpType[] = ["signup", "email"];

/** The link in the verification email: verifies the address and starts the session. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  // Fixed targets only: nothing from the link decides where the user goes.
  const failed = new URL("/sign-up?error=link", request.url);

  if (!tokenHash || !type || !TYPES.includes(type)) {
    return NextResponse.redirect(failed);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) return NextResponse.redirect(failed);
  } catch {
    Sentry.captureException(new Error("email verification failed unexpectedly"));
    return NextResponse.redirect(failed);
  }

  return NextResponse.redirect(new URL("/?verified=1", request.url));
}
