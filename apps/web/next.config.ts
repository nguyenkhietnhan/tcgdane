import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  env: {
    // "production" or "preview" on Vercel. Used to label error reports.
    NEXT_PUBLIC_APP_ENV: process.env.VERCEL_ENV || "development",
  },
};

const { SENTRY_AUTH_TOKEN, SENTRY_ORG, SENTRY_PROJECT } = process.env;
const uploadSourceMaps = Boolean(
  SENTRY_AUTH_TOKEN && SENTRY_ORG && SENTRY_PROJECT,
);

export default withSentryConfig(nextConfig, {
  authToken: SENTRY_AUTH_TOKEN,
  org: SENTRY_ORG,
  project: SENTRY_PROJECT,
  sourcemaps: { upload: uploadSourceMaps },
  release: { create: uploadSourceMaps },
  telemetry: false,
});
