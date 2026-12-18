# Check the change

- `npm test -- tests/catalog` (mapper and writer).
- `npx supabase db start`, then `npx supabase test db` (needs Docker; otherwise the CI `database` job).

Hosted database (owner, before `dev` goes to `main`): apply the migration, then `npm run import:catalog -- --set <id>` for every loaded set.
