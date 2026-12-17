/** How current a variant's price is (P-02). A data date is a UTC day, "YYYY-MM-DD". */
export type Freshness = "none" | "fresh" | "stale";

/** TCGCSV publishes about 20:00 UTC, so a price is as old as that moment of its data date. */
const PUBLISH_TIME = "T20:00:00Z";
const STALE_AFTER_MS = 48 * 60 * 60 * 1000;

export function priceFreshness(checkedOn: string | null, now: Date): Freshness {
  if (checkedOn === null) return "none";
  return now.getTime() - Date.parse(`${checkedOn}${PUBLISH_TIME}`) > STALE_AFTER_MS ? "stale" : "fresh";
}

/** The newest of some "YYYY-MM-DD" dates, or null for none. */
export function latestDate(dates: string[]): string | null {
  return dates.reduce<string | null>((latest, date) => (latest === null || date > latest ? date : latest), null);
}

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "2026-12-16" as "Dec 16, 2026". */
export function formatDataDate(date: string): string {
  return dateFormat.format(new Date(`${date}T00:00:00Z`));
}
