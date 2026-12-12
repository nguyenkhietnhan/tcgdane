import type { ErrorEvent } from "@sentry/nextjs";

/**
 * Sentry options shared by the browser, Node.js and edge runtimes. Errors only,
 * with no personal data. Without a DSN nothing is sent.
 *
 * The defaults must stay as direct `process.env.NEXT_PUBLIC_*` references, so
 * that Next.js can inline them into the browser bundle.
 */
export function monitoringOptions(
  dsn = process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment = process.env.NEXT_PUBLIC_APP_ENV,
) {
  return {
    dsn,
    enabled: Boolean(dsn),
    environment: environment || "development",
    // Sentry collects every category that is not turned off here.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
    },
    beforeSend(event: ErrorEvent) {
      delete event.user;
      return event;
    },
  };
}
