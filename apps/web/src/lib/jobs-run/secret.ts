// Who may start the daily run (SCRUM-146). The route is absent until a long enough secret is set.

import { createHash, timingSafeEqual } from "node:crypto";

export const MIN_SECRET_LENGTH = 32;

const digest = (value: string) => createHash("sha256").update(value).digest();

/** The status to refuse with, or null when the caller may go on. */
export function refusal(authorization: string | null, secret: string | undefined): 404 | 401 | null {
  // HTTP trims a header's ends, so a space pasted into the setting would never match.
  const expected = secret?.trim() ?? "";
  if (expected.length < MIN_SECRET_LENGTH) return 404;
  return timingSafeEqual(digest(authorization ?? ""), digest(`Bearer ${expected}`)) ? null : 401;
}
