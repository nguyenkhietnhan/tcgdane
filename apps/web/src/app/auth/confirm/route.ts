import * as Sentry from "@sentry/nextjs";
import { type NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth-server/auth";
import { appUrl } from "@/lib/auth-server/config";
import { resetTokenIsLive } from "@/lib/auth-server/db";
import { RESET_COOKIE, RESET_COOKIE_MAX_AGE_SECONDS } from "@/lib/reset-cookie";
import { RETURN_COOKIE, safeReturnPath } from "@/lib/return-path";

/** The link in the verification and reset emails. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const token = searchParams.get("token");
  const type = searchParams.get("type");

  // Redirects use the public address: behind a proxy, request.url is the internal one.
  const site = appUrl();

  // Nothing in the link decides where the user goes; the only variable target is the validated return cookie.
  const isReset = type === "recovery";
  const failed = new URL(isReset ? "/forgot-password?error=link" : "/sign-up?error=link", site);

  if (!token || token.length > 2000 || (type !== "signup" && type !== "recovery")) {
    return NextResponse.redirect(failed);
  }

  try {
    if (isReset) {
      if (!(await resetTokenIsLive(token))) return NextResponse.redirect(failed);
      const response = NextResponse.redirect(new URL("/reset-password", site));
      response.cookies.set(RESET_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: RESET_COOKIE_MAX_AGE_SECONDS,
      });
      return response;
    }

    const verified = await getAuth().api.verifyEmail({ query: { token }, headers: request.headers, asResponse: true });
    const session = verified.headers.getSetCookie();
    // A bad, expired or already used link starts no session.
    if (!verified.ok || session.length === 0) return NextResponse.redirect(failed);

    // The path saved at sign-up (same browser only), checked again here. The link itself decides nothing.
    const next = safeReturnPath(request.cookies.get(RETURN_COOKIE)?.value);
    const response = NextResponse.redirect(new URL(next ?? "/?verified=1", site));
    if (request.cookies.has(RETURN_COOKIE)) response.cookies.delete(RETURN_COOKIE);
    // After the cookie calls above, which rewrite the header.
    for (const cookie of session) response.headers.append("set-cookie", cookie);
    return response;
  } catch {
    Sentry.captureException(new Error("email link verification failed unexpectedly"));
    return NextResponse.redirect(failed);
  }
}
