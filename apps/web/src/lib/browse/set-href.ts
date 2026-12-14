/** The address of a set. A set code is unique only within a game, so the address names both (SCRUM-52). */
export function setHref(gameSlug: string, code: string): string {
  return `/sets/${encodeURIComponent(gameSlug)}/${encodeURIComponent(code)}`;
}

/**
 * An address part as the page gets it. Next.js hands over dynamic parts still percent-encoded, so a code
 * with a space or an ampersand would never match. A part that cannot be decoded is returned as it is, so
 * it matches nothing and the page shows not found.
 */
export function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
