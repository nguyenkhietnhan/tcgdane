import { type NextRequest, NextResponse } from "next/server";
import { safeReturnPath } from "@/lib/return-path";
import { updateSession } from "@/lib/supabase/proxy";

/** Pages a signed-in user has no use for. */
export const SIGNED_OUT_ONLY = ["/sign-in", "/forgot-password"];

export async function proxy(request: NextRequest) {
  const { response, user } = await updateSession(request);

  if (user && SIGNED_OUT_ONLY.includes(request.nextUrl.pathname)) {
    const next = safeReturnPath(request.nextUrl.searchParams.get("next"));
    return NextResponse.redirect(new URL(next ?? "/portfolio", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
