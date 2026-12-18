/** Data dates for seeded price checks (SCRUM-26). Relative to now, because the app judges age by the real clock. */

/** The UTC day `days` days ago, "YYYY-MM-DD"; a negative number is in the future. */
export function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** "2026-12-16" as the card page writes it, "Dec 16, 2026". */
export function shownDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** Today where the browser is, "YYYY-MM-DD" (SCRUM-31); `daysBack` days earlier when given. */
export function localDay(daysBack = 0, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000));
}
