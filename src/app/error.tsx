"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { ErrorState } from "@/components/states/ErrorState";

export default function RouteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  // Errors caught by a boundary are only reported if the boundary does it.
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main>
      <ErrorState onRetry={() => retry()} />
    </main>
  );
}
