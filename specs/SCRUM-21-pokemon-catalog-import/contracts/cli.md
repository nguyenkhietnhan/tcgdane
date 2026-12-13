# Contract: import command

Command (from the repository root): `npm run import:catalog -- [--set <id>]...`

| Input | Meaning |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | database address (already in `.env.example`) |
| `SUPABASE_SERVICE_ROLE_KEY` | server-only key (already in `.env.example`); read from `apps/web/.env.local` |
| `--set <id>` | optional, repeatable; import only these TCGdex set IDs |

Output (stdout): one line per set (`<code> <name>: added a, updated u, unchanged n, failed f`), then a total line for sets, cards and variants, and a list of failed cards with the reason. Cards without image, rarity or product ID are counted in the total line.

Exit status: 0 when nothing failed; 1 when any set or card failed or the database or source could not be reached; 2 for bad arguments or missing environment variables. Secrets are never printed.
