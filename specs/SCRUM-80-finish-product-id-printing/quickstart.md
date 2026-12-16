# Quickstart

```
npm test -- tests/catalog
npm run lint && npm run typecheck
npx supabase db reset && npx supabase test db   # needs Docker
```

## Owner steps on the hosted database (before `dev` is merged into `main`)

1. Apply the new migration (`npx supabase db push`, or run its SQL in the dashboard).
2. Import every loaded set again: `npm run import:catalog` (all sets), or one `--set <id>` per loaded set, with the hosted values in a private shell.
3. Check in the SQL editor that `ex1` cards 5 and 13 (Normal) and 93 and 94 (Holofoil) have no `tcgplayer_product_id`.
