// Limits the app keeps itself: the library's limiter does not see calls made by server actions.
// In memory, so they reset when the server restarts.

const EMAIL_WAIT_MS = 60_000;
const SIGN_IN_WINDOW_MS = 5 * 60_000;
const SIGN_IN_FAILURES = 10;
const SIGN_IN_PER_EMAIL = 30;
const CLIENT_WINDOW_MS = 10 * 60_000;
const CLIENT_REQUESTS = 10;
const TOTAL_WINDOW_MS = 60 * 60_000;
const TOTAL_REQUESTS = 200;
const MAX_KEYS = 10_000;

const emails = new Map<string, number>();
const failures = new Map<string, number[]>();
const requests = new Map<string, number[]>();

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

/** Timestamps of `key` still inside the window. */
function recent(map: Map<string, number[]>, key: string, windowMs: number, now: number): number[] {
  return (map.get(key) ?? []).filter((at) => now - at < windowMs);
}

function record(map: Map<string, number[]>, key: string, list: number[]): void {
  map.delete(key);
  map.set(key, list);
  trim(map);
}

/**
 * Counts a sign-in attempt before the password is checked, so parallel requests cannot slip past,
 * and says whether it may go on. The per-email cap holds when the client address is forged.
 */
export function signInAttempt(email: string, client: string, now = Date.now()): boolean {
  const keys = [
    { key: `${email}|${client}`, limit: SIGN_IN_FAILURES },
    { key: email, limit: SIGN_IN_PER_EMAIL },
  ];
  const lists = keys.map(({ key }) => recent(failures, key, SIGN_IN_WINDOW_MS, now));
  if (keys.some(({ limit }, i) => lists[i].length >= limit)) return false;
  keys.forEach(({ key }, i) => record(failures, key, [...lists[i], now]));
  return true;
}

export function signInSucceeded(email: string, client: string): void {
  failures.delete(`${email}|${client}`);
  failures.delete(email);
}

/** Limits how many emails one client, and everyone together, can make the app send. */
export function mailRequestAllowed(client: string, now = Date.now()): boolean {
  const mine = recent(requests, client, CLIENT_WINDOW_MS, now);
  const all = recent(requests, "*", TOTAL_WINDOW_MS, now);
  if (mine.length >= CLIENT_REQUESTS || all.length >= TOTAL_REQUESTS) return false;
  record(requests, client, [...mine, now]);
  record(requests, "*", [...all, now]);
  return true;
}

/**
 * The address the nearest proxy added: the last entry, since a client can write the earlier ones.
 * Check it again when the host is chosen.
 */
export function clientAddress(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
}

export function resetLimits(): void {
  emails.clear();
  failures.clear();
  requests.clear();
}
