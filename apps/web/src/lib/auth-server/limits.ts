// Limits the app keeps itself: the library's limiter does not see calls made by server actions.
// In memory, so they reset when the server restarts.

const EMAIL_WAIT_MS = 60_000;
const SIGN_IN_WINDOW_MS = 5 * 60_000;
const SIGN_IN_FAILURES = 10;
const MAX_KEYS = 10_000;

const emails = new Map<string, number>();
const failures = new Map<string, number[]>();

function trim(map: Map<string, unknown>): void {
  // The oldest entries go first, so a flood of addresses cannot fill the memory.
  while (map.size > MAX_KEYS) map.delete(map.keys().next().value as string);
}

/** 0 when an email may be sent now (and counts it), else the seconds still to wait. */
export function emailWaitSeconds(kind: "verify" | "reset", email: string, now = Date.now()): number {
  const key = `${kind}:${email}`;
  const until = emails.get(key) ?? 0;
  if (until > now) return Math.ceil((until - now) / 1000);
  emails.delete(key);
  emails.set(key, now + EMAIL_WAIT_MS);
  trim(emails);
  return 0;
}

function recent(key: string, now: number): number[] {
  return (failures.get(key) ?? []).filter((at) => now - at < SIGN_IN_WINDOW_MS);
}

export function signInBlocked(key: string, now = Date.now()): boolean {
  return recent(key, now).length >= SIGN_IN_FAILURES;
}

export function signInFailed(key: string, now = Date.now()): void {
  const list = [...recent(key, now), now];
  failures.delete(key);
  failures.set(key, list);
  trim(failures);
}

export function signInSucceeded(key: string): void {
  failures.delete(key);
}

export function resetLimits(): void {
  emails.clear();
  failures.clear();
}
