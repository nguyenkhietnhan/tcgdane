# Quickstart: validate SCRUM-52

Prerequisites: Node.js 24, `npm ci`; Docker for the database commands.

1. `npx supabase db reset` then `npx supabase test db`: `browse_sets.test.sql` passes, including the two-games-same-code case.
2. `npm run lint`, `npm run typecheck`, `npm test`: pass.
3. `npm run dev`, then in a browser:
   - `/sets`: a set link goes to `/sets/pokemon/<code>`.
   - `/sets/<code>` (old address) redirects to `/sets/pokemon/<code>`, `?page=2` kept.
   - `/sets/nogame/<code>` and `/sets/Pokemon/<code>` show the not-found page.
   - A card page's set link goes to `/sets/pokemon/<code>`.
4. `npm run e2e` (needs `E2E_SUPABASE_URL` and `E2E_SUPABASE_SERVICE_ROLE_KEY` for the seeded specs): set-browsing specs pass.

Expected: every step passes; no test removed or skipped.
