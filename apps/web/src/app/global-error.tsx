"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { ErrorState } from "@/components/states/ErrorState";
import "./globals.css";

/** Replaces the root layout when the layout itself fails. */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main>
          <ErrorState onRetry={() => retry()} />
        </main>
      </body>
    </html>
  );
}
