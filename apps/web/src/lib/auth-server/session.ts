import { getSessionCookie } from "better-auth/cookies";
import { headers } from "next/headers";
import { cache } from "react";
import { getAuth } from "./auth.ts";

export type SessionUser = { id: string; email: string; verified: boolean };

/**
 * The signed-in user, checked against the database, or null. Request data: call it behind
 * Suspense. Throws when the check itself fails. Without a session cookie nothing is asked.
 * proxy.ts keeps the session fresh, because a page cannot write cookies.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const requestHeaders = await headers();
  if (!getSessionCookie(requestHeaders)) return null;
  const found = await getAuth().api.getSession({ headers: requestHeaders, query: { disableRefresh: true } });
  if (!found) return null;
  return { id: found.user.id, email: found.user.email, verified: found.user.emailVerified };
});
