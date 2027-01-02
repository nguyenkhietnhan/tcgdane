import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

throw new Error("SCRUM-156: deliberate build failure, to be reverted");

const nextConfig: NextConfig = {
  // Next 16 locks the build folder, so a second `next dev` in the same project fails. The e2e runner
  // (e2e/web/run-e2e.mjs) sets this to give its own app a separate folder. Unset: the usual ".next".
  distDir: process.env.NEXT_DIST_DIR || ".next",
  /* config options here */
  // Tailwind (SCRUM-134), as the bundled CSS guide sets it up.
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } } },
  cacheComponents: true,
  partialPrefetching: true,
  // A set code is unique only within a game, so a set address names the game (SCRUM-52). The old
  // address without a game goes to Pokémon, the only game at launch. Temporary: the default may change.
  async redirects() {
    return [
      { source: "/sets/:code", destination: "/sets/pokemon/:code", permanent: false },
      // The takedown page is also the contact page (SCRUM-154).
      { source: "/contact", destination: "/takedown", permanent: false },
    ];
  },
  env: {
    // Labels error reports. APP_ENV on the web host; "production" or "preview" on Vercel.
    NEXT_PUBLIC_APP_ENV: process.env.APP_ENV || process.env.VERCEL_ENV || "development",
    // The build version, set by scripts/build.ts (SCRUM-67). Empty for a local build.
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || "",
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
