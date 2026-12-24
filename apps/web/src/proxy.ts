import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth-server/auth";
import { appUrl } from "@/lib/auth-server/config";
import { safeReturnPath } from "@/lib/return-path";

/** Pages a signed-in user has no use for. */
export const SIGNED_OUT_ONLY = ["/sign-in", "/forgot-password"];

/** Keeps the session fresh and turns signed-in users away from the sign-in pages. Protects no page. */
export async function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) return NextResponse.next();

  let signedIn = false;
  let cookies: string[] = [];
  try {
    const found = await getAuth().api.getSession({ headers: request.headers, returnHeaders: true });
    signedIn = Boolean(found.response);
    cookies = found.headers.getSetCookie();
  } catch {
    // Sign-in not configured or the database cannot be reached: pages still load.
  }

  let response = NextResponse.next();
  if (signedIn && SIGNED_OUT_ONLY.includes(request.nextUrl.pathname)) {
    const next = safeReturnPath(request.nextUrl.searchParams.get("next"));
    // Not request.url: behind a proxy that is the internal address.
    response = NextResponse.redirect(new URL(next ?? "/portfolio", appUrl()));
  }
  for (const cookie of cookies) response.headers.append("set-cookie", cookie);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
