# Quickstart: Text search (C-02)

Prerequisites: Node.js 24, Docker (for the local database), `npm ci`.

1. `npx supabase db start`, then import a few sets: `npm run import:catalog -- --set base1 --set sv3pt5` (see `apps/web/CLAUDE.md`; needs `.env.local` pointing at the local database).
2. `npx supabase test db` : the search function tests pass.
3. `npm test -- tests/search` : helper and component tests pass.
4. `npm run dev`, open `http://localhost:3000`, type "pika" in the top bar: cards appear with image, name, set, number and rarity.
5. Press Enter, clear the box: the term appears under recent searches. Type "zzzzqx": the tip and the sets link appear.
6. `npm run time:search` : prints the catalog size, p50 and p95; p95 must be under 500 ms.
