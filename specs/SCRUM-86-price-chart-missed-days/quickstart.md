# Quickstart

1. `npx supabase db start`, then `npx supabase test db`.
2. `npm test`, `npm run lint`, `npm run typecheck`.
3. Playwright: full local Supabase (`npx supabase start`), app and `E2E_SUPABASE_*` variables pointed at it (never the hosted project), `npm run e2e -w @tcgdane/e2e-web -- tickets/SCRUM-86`.

Manual, after the merge: the owner applies the migration to the hosted database.
