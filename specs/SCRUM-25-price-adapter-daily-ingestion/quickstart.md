# Quickstart

1. `npm test -- tests/prices` (no network, no database).
2. With Docker: `npx supabase db start` then `npx supabase test db`.
3. Real run (owner, after the migration is applied and the catalog imported): GitHub > Actions > Prices > Run workflow on `main`, or `npm run ingest:prices` with the hosted values in `apps/web/.env.local`. The log ends with no failures and exit 0; a second run reports 0 added and 0 changed.
