/** The address of a set. A set code is unique only within a game, so the address names both (SCRUM-52). */
export function setHref(gameSlug: string, code: string): string {
  return `/sets/${encodeURIComponent(gameSlug)}/${encodeURIComponent(code)}`;
}
