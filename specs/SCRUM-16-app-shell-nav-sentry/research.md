# Research: App Shell, Navigation and Error Monitoring

Checked 2026-12-10.

## R1. Error monitoring SDK

- **Decision**: `@sentry/nextjs` 11 (11.26.0 is current). Errors only: no tracing, session replay,
  profiling or feedback widget.
- **Rationale**: its peer range includes Next.js 16 and its Node range includes Node 24 (`npm view`).
  Errors only is all the spec asks for and keeps free-tier usage low.
- **Alternatives**: the Sentry setup wizard (adds tracing, replay and example pages that would have
  to be removed); SDK 10 (superseded).

## R2. SDK setup for the App Router

- **Decision**: manual setup: `src/instrumentation-client.ts`, `src/instrumentation.ts` (exports
  `onRequestError`), `src/sentry.server.config.ts`, `src/sentry.edge.config.ts`,
  `src/app/global-error.tsx`, and `withSentryConfig` imported from `@sentry/nextjs/config`.
- **Rationale**: [Sentry manual setup guide](https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/).
  `instrumentation.ts` must sit in `src/` because the app uses `src/app`.
- **Alternatives**: a tunnel route to get past ad blockers (not required; the spec accepts that a
  blocked report is lost).

## R3. Cache Components compatibility (main risk)

- **Decision**: keep `cacheComponents: true`. Install the SDK and run a production build before
  writing anything else for monitoring.
- **Rationale**: Sentry 10 had build failures with Cache Components, because the SDK reads the clock
  or random numbers during prerendering
  ([#21333](https://github.com/getsentry/sentry-javascript/issues/21333), fixed in 10.59.0;
  [#23592](https://github.com/getsentry/sentry-javascript/issues/23592) and
  [#26431](https://github.com/getsentry/sentry-javascript/issues/26431) reported later, the latter
  in profiling, which is not used here). Nothing found confirms the state in version 11. **Unverified
  until the build runs.**
- **Fallback**: if the build fails, find the failing call and apply the upstream workaround. Turning
  `cacheComponents` off is a last resort and needs the owner's agreement.

## R4. Personal data (FR-014)

- **Decision**: set `dataCollection` explicitly with user info, cookies, headers, bodies, query
  parameters and stack variables all off; delete `event.user` in `beforeSend`; turn on "Prevent
  Storing of IP Addresses" in the Sentry project.
- **Rationale**: in version 11 an unset `dataCollection` collects everything
  ([migration guide](https://docs.sentry.io/platforms/javascript/guides/nextjs/migration/v10-to-v11/)).
  The project setting covers the address Sentry can see from the connection itself.
- **Alternatives**: the guide's key-name deny list (best effort only; nothing here needs headers).

## R5. Configuration and environments (FR-013, FR-015)

- **Decision**: `NEXT_PUBLIC_SENTRY_DSN` turns monitoring on; unset means nothing is sent. The
  environment name comes from `VERCEL_ENV`, passed to the browser through `env` in `next.config.ts`
  as `NEXT_PUBLIC_APP_ENV`, defaulting to `development`. Source maps upload only when
  `SENTRY_AUTH_TOKEN`, `SENTRY_ORG` and `SENTRY_PROJECT` are set.
- **Rationale**: the SDK sends nothing without a DSN. Passing the environment through the config
  needs no extra dashboard setting.
- **To verify at install**: the option names for disabling source map upload and build telemetry;
  the docs pages read did not state them.

## R6. Error, loading and not-found files

- **Decision**: `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx` in `src/app`. Error
  files use the `retry` prop and report the error with `Sentry.captureException`.
- **Rationale**: `retry` is stable since Next.js 16.3 (bundled docs,
  `app/api-reference/file-conventions/error.md`). Errors caught by a boundary are not reported
  unless the boundary reports them.

## R7. Active link under Cache Components

- **Decision**: a small client component reads `usePathname`, wrapped in `Suspense` with the same
  links, unmarked, as fallback.
- **Rationale**: static routes do not need the boundary, but later dynamic routes (card pages) would
  fail the build without it (bundled docs, `use-pathname.md`).

## R8. Styling and menus

- **Decision**: CSS Modules, one breakpoint at 768 px, no UI library. The mobile menu and account
  menu are buttons with `aria-expanded` that close on Escape and on selection. The currency selector
  is a native `select`.
- **Rationale**: no new dependency (constitution VII), and native elements give keyboard support.
- **Unavailable controls** (search, Sign in) use `aria-disabled` and a visible hint, not the
  `disabled` attribute, so keyboard users can still reach them and learn why (FR-009).
- **Alternatives**: Tailwind or a component library (more than three controls justify).

## R9. Tests

- **Decision**: Vitest with `react-dom/server` static rendering for the top bar and shared states,
  plus a unit test of the monitoring options. Widen `include` to `tests/**/*.test.{ts,tsx}`.
  Keyboard behaviour and layout widths are checked by hand ([quickstart](quickstart.md)).
- **Rationale**: no new test dependencies.
- **Alternatives**: Testing Library with jsdom, or Playwright (worth it once there are real flows).

## R10. Proving capture (SC-005)

- **Decision**: a temporary test page and route handler on the ticket branch, checked on the preview,
  then removed in a follow-up commit. After merge, check production by throwing from the browser
  console.
- **Rationale**: follows the `CLAUDE.md` rule for checks that need a deployment.
