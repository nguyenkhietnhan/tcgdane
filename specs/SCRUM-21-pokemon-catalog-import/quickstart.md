# Quickstart: validate the catalog import

Prerequisites: Node.js 24, `npm ci`, Docker for the local database.

1. `npx supabase db reset` builds the local database with all migrations, including the new function.
2. `npx supabase test db` runs the pgTAP tests (the function's tests are included).
3. `npm test` runs the Vitest tests (source client, mapping, run logic) against recorded fixtures; no network.
4. Put the local `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (from `npx supabase status`) in `apps/web/.env.local`.
5. Small real run: `npm run import:catalog -- --set base1 --set sv03.5`. Expect a summary, exit status 0, a `base1` set with 102 cards, and several variants for cards that have more than one finish.
6. Run the same command again. Expect `unchanged` for every row and nothing added or updated.
7. Manual, owner only: apply the migration to the hosted database, put the hosted values in a private shell (never in a file), and run `npm run import:catalog` for the full load (expect up to about 90 minutes).

Details: [cli.md](contracts/cli.md), [database-function.md](contracts/database-function.md), [data-model.md](data-model.md).
