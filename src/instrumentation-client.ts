import * as Sentry from "@sentry/nextjs";
import { monitoringOptions } from "@/lib/monitoring";

Sentry.init(monitoringOptions());

// The SDK asks for this hook. It records nothing while tracing is off.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
