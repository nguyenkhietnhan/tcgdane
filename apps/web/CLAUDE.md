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
- Catalog import (C-01): `npm run import:catalog -- [--set <id>]...` runs `scripts/import-catalog.ts` (Node runs the `.ts` files directly, so imports in `src/lib/catalog/` and the script are relative with a `.ts` suffix, not `@/`). It reads TCGdex (`tcgdex.ts`, paced, custom User-Agent), maps it (`map.ts`: one variant per finish, Pocket sets skipped, image address stored with `/high.webp`, no files downloaded), and writes each card through the database functions `import_catalog_set` and `import_catalog_card` (`writer.ts`, service role only; one transaction per card, rewrites only changed rows). It needs `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`, prints counts per set and in total, lists failed cards, and exits 1 on any failure and 2 on bad arguments or missing variables. Check the target before a full run: `.env.local` may point at the hosted database. A full run is about 20,000 requests (up to about 90 minutes) and can be repeated safely.
- Styling is CSS Modules and `src/app/globals.css`.
- `tests/`: Vitest, no DOM environment; components are tested with `renderToStaticMarkup`. `@/` maps to `src/`.
