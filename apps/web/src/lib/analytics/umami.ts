/**
 * Sends the events of track.ts to Umami Cloud (SCRUM-147). Umami's own script is not loaded: it
 * would send the page title, the referrer and the full address. No cookie is set or sent.
 */

import type { AnalyticsEvent } from "./track";

const SEND_URL = "https://gateway.umami.is/api/send";

export type PageContext = { hostname: string; screen: string; language: string; path: string };

/** The sender for a website, or nothing when no website ID is set. */
export function umamiSender(
  websiteId: string | undefined,
  context: () => PageContext,
  fetchFn: typeof fetch = (...args) => fetch(...args),
): ((event: AnalyticsEvent) => void) | undefined {
  const website = websiteId?.trim();
  if (!website) return undefined;
  return (event) => {
    const { hostname, screen, language, path } = context();
    const payload =
      event.name === "page_view"
        ? { website, hostname, screen, language, url: event.path }
        : { website, hostname, screen, language, url: path, name: event.name };
    // Not awaited: a failed or blocked send changes nothing on the page.
    void fetchFn(SEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "event", payload }),
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true,
    }).catch(() => {});
  };
}
