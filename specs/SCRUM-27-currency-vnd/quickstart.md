# Validate

1. `npx supabase db reset`, `npx supabase test db`.
2. `npm test`, `npm run lint`, `npm run typecheck`.
3. With local settings: `npm run ingest:fx` twice; the second run adds nothing.
4. `npm run dev`: pick VND, reload, open a card page and see the note.
5. Owner, production: apply the migration to the hosted database, merge `dev` into `main`, run the `Prices` workflow once.
