import { isAuthSessionMissingError } from "@supabase/supabase-js";

type AuthFailure = Parameters<typeof isAuthSessionMissingError>[0];

/**
 * True when `getUser()` failed because the service did, not because nobody is signed in. A missing
 * or refused session (4xx) is signed out; a timeout (408) or rate limit (429) is not a refusal.
 */
export function isAuthServiceFailure(error: AuthFailure): boolean {
  if (!error || isAuthSessionMissingError(error)) return false;
  const status = (error as { status?: number }).status ?? 0;
  return status < 400 || status >= 500 || status === 408 || status === 429;
}
