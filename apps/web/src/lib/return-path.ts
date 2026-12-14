/** Where a visitor wanted to go before being asked to sign in. */
export const RETURN_COOKIE = "return-to";
export const RETURN_COOKIE_MAX_AGE_SECONDS = 3600;
const MAX_LENGTH = 200;

/**
 * Returns the path when it is an internal path (one leading slash, same site), else null.
 * Call it on every read: the value comes from a link, a form field or a cookie.
 */
export function safeReturnPath(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_LENGTH) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.includes("\\") || /[\u0000-\u001f\u007f]/.test(raw)) return null;
  try {
    const base = "http://return-path.invalid";
    if (new URL(raw, base).origin !== base) return null;
  } catch {
    return null;
  }
  return raw;
}

/** The link with `?next=` added, or the link unchanged when there is no valid path. */
export function withReturnPath(href: string, next: unknown): string {
  const path = safeReturnPath(next);
  return path ? `${href}?next=${encodeURIComponent(path)}` : href;
}

/** A search parameter can be a list; take the first value. */
export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
