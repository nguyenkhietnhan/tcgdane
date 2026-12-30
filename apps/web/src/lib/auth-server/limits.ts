// Limits the app keeps itself: the library's limiter does not see calls made by server actions.
// In memory, so they reset when the server restarts.

import { timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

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
/** email|client pairs that have signed in: their owner is not held back by other clients' guesses. */
const known = new Map<string, true>();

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
 * and says whether it may go on. The per-email cap holds when the client address is forged; a
 * client the account has signed in from is not held by it, so strangers cannot lock the owner out.
 */
export function signInAttempt(email: string, client: string, now = Date.now()): boolean {
  const pair = `${email}|${client}`;
  const keys = [{ key: pair, limit: SIGN_IN_FAILURES }];
  if (!known.has(pair)) keys.push({ key: email, limit: SIGN_IN_PER_EMAIL });
  const lists = keys.map(({ key }) => recent(failures, key, SIGN_IN_WINDOW_MS, now));
  if (keys.some(({ limit }, i) => lists[i].length >= limit)) return false;
  keys.forEach(({ key }, i) => record(failures, key, [...lists[i], now]));
  return true;
}

export function signInSucceeded(email: string, client: string): void {
  failures.delete(`${email}|${client}`);
  failures.delete(email);
  known.set(`${email}|${client}`, true);
  trim(known);
}

/** Limits how often one client can ask for an email. */
export function mailRequestAllowed(client: string, now = Date.now()): boolean {
  const mine = recent(requests, client, CLIENT_WINDOW_MS, now);
  if (mine.length >= CLIENT_REQUESTS) return false;
  record(requests, client, [...mine, now]);
  return true;
}

/** Counts one message about to be sent; false when everyone together has had enough this hour. */
export function mailSendAllowed(now = Date.now()): boolean {
  const all = recent(requests, "*", TOTAL_WINDOW_MS, now);
  if (all.length >= TOTAL_REQUESTS) return false;
  record(requests, "*", [...all, now]);
  return true;
}

let warned = false;

/** True when the request carries the secret that our Cloudflare rule adds. */
function cameThroughCloudflare(headers: Headers, secret: string | undefined): boolean {
  const expected = Buffer.from(secret?.trim() ?? "");
  const sent = Buffer.from(headers.get("x-origin-secret") ?? "");
  return expected.length > 0 && sent.length === expected.length && timingSafeEqual(sent, expected);
}

/**
 * The address the nearest proxy added: the last entry, since a client can write the earlier ones.
 * Behind Cloudflare that is an edge address shared by many visitors, so a request that carries the
 * CF_ORIGIN_SECRET header is counted by Cloudflare's CF-Connecting-IP instead. Without the secret
 * anyone who reaches the host directly could write that header.
 */
export function clientAddress(headers: Headers, env: Record<string, string | undefined> = process.env): string {
  if (cameThroughCloudflare(headers, env.CF_ORIGIN_SECRET)) {
    const visitor = headers.get("cf-connecting-ip")?.trim() ?? "";
    if (isIP(visitor)) return visitor;
  } else if (env.CF_ORIGIN_SECRET?.trim() && headers.has("cf-connecting-ip") && !warned) {
    // Once a run: a wrong value or a missing rule would otherwise go unnoticed.
    warned = true;
    console.warn("CF_ORIGIN_SECRET is set, but a request from Cloudflare did not carry it");
  }
  return headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";
}

export function resetLimits(): void {
  emails.clear();
  failures.clear();
  requests.clear();
  known.clear();
}
