# Contract: `npm run ingest:prices`

No arguments. Reads `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

| Exit | Meaning |
|---|---|
| 0 | at least one variant priced and nothing failed |
| 1 | a source or write failure, or no variant priced |
| 2 | arguments given, or a setting missing (named in the message) |

The log shows the data date, variants priced, prices added, changed and unchanged, skips by reason (no product ID, product not at source, no matching finish, no market price, older data) and every failure.

## Workflow `.github/workflows/prices.yml`

Triggers: `schedule` (`30 21 * * *`) and `workflow_dispatch` only.
