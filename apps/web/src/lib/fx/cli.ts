// When the rate run counts as failed, for the script and the daily run in the app.

import type { FxSummary } from "./ingest.ts";

export function fxRunFailed(summary: FxSummary): boolean {
  return summary.failures.length > 0 || summary.stored === 0;
}
