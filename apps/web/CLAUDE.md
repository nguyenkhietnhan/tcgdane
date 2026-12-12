# CLAUDE.md (apps/web)

Rules for the Next.js app. General rules are in the root `CLAUDE.md`. Paths here are from `apps/web/`; run commands from the repository root. Local env values go in `apps/web/.env.local` (copy `.env.example`).

## Current code

Next.js 16 (App Router), React 19, TypeScript. This Next.js version differs from older ones: read the guide in `node_modules/next/dist/docs/` before writing code (see `AGENTS.md`). For example, error boundaries receive `retry`, and `next.config.ts` turns on `cacheComponents` and `partialPrefetching`.

- `src/app/`: `/` plus placeholder pages `/explore`, `/sets` and `/portfolio`, and the root `loading`, `error`, `global-error` and `not-found` files.
- `src/components/shell/`: the top bar, with navigation, mobile menu and account menu. Search is shown as unavailable, the account menu links to sign-up (sign-in is shown as coming soon), and USD is the only currency.
- `src/components/states/`: shared `Loading`, `EmptyState` and `ErrorState`.
- `src/lib/`: `nav.ts` (section list), `site.ts` (title and description), `monitoring.ts` (Sentry options), `auth.ts` (sign-up rules and error messages), `supabase/` (environment check and the server client).
- Sign-up (A-01): `/sign-up` (form and server actions in `src/app/sign-up/`) and `/auth/confirm` (the link in the verification email; it verifies and signs the user in). Supabase Auth settings live in `supabase/config.jsonc` (confirmation on, 8-character passwords, one email a minute) with the email template in `supabase/templates/`. The hosted project needs the same settings by hand.
- Sentry is wired up in `src/instrumentation*.ts` and `src/sentry.*.config.ts`, all using `monitoringOptions()`. It sends errors only, with no personal data, and nothing without `NEXT_PUBLIC_SENTRY_DSN`. An error boundary must call `Sentry.captureException` itself.
- Styling is CSS Modules and `src/app/globals.css`.
- `tests/`: Vitest, no DOM environment; components are tested with `renderToStaticMarkup`. `@/` maps to `src/`.
