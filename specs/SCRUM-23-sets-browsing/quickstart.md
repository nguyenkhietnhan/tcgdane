# Quickstart: Sets browsing (C-03)

Prerequisites: `npm ci`; a database with the catalog (`npm run import:catalog -- --set <id>`) and `apps/web/.env.local` pointing at it.

1. `npx supabase db reset` (needs Docker), then `npx supabase test db`: the browse tests pass.
2. `npm run lint`, `npm run typecheck`, `npm test`: all pass.
3. `npm run dev`; open `/sets`: sets are newest first, 24 per page; page controls work.
4. Open a set: cards show in number order, 24 per page; `?page=2` works; `?page=0`, `?page=abc` and a page past the end show not found; `/sets/no-such-set` shows not found.
5. Signed out: no sign-in prompt anywhere.
6. `npm run e2e`: the SCRUM-23 specs pass (added in a later step).
