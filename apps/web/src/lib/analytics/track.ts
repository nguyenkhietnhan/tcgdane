/**
 * The one place page views and key actions are recorded (SCRUM-143). umami.ts provides
 * `window.tcgAnalytics` when a website ID is set (SCRUM-147); without it nothing is sent. Nothing
 * personal goes through: a page view carries the path with ids taken out and no query, and the
 * actions carry no data. */

export type AnalyticsEvent =
  | { name: "page_view"; path: string }
  | { name: "search" }
  | { name: "add" }
  | { name: "sign_up" };

declare global {
  interface Window {
    tcgAnalytics?: (event: AnalyticsEvent) => void;
  }
}

const UUID = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi;

/** The path without the query or fragment, with collection ids replaced. */
export function safePath(path: string): string {
  return path.split(/[?#]/)[0].replace(UUID, ":id");
}

export function track(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  const safe = event.name === "page_view" ? { name: event.name, path: safePath(event.path) } : { name: event.name };
  try {
    window.tcgAnalytics?.(safe);
  } catch {
    // Measuring must never break the page.
  }
}
