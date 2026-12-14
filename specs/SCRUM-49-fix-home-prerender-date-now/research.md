# Research: SCRUM-49

## Reproduction (2026-12-14, Next.js 16.5.1, Node 24, current `dev`)

- `npm run build` and `next start` with `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321` and a dummy anon key: no "unstable value Date.now()" text in build output or server log; `/`, `/sets`, `/explore`, `/sign-in`, `/portfolio` all return 200. (The Supabase address is unreachable on purpose; the menu falls back to signed-out.)
- Without the Supabase variables (as in `apps/web/.env.local`) the session code is never reached, so that setup cannot show the bug.
- Production ran `290a42e`; `TopBar` changed after it only by adding `SearchBox`. The bug could not be reproduced, so the cause is not confirmed.

## Decision

- Decision: make the request-time requirement explicit in `AccountSlot` with `await connection()` (from `next/server`) before `createClient()`. It always defers the session read to request time, whatever Next.js does with `cookies()` during a prerender, and the surrounding Suspense keeps the page shell static.
- Rationale: smallest change that matches the ticket's expected result; no visible change.
- Alternatives: rethrow framework errors in the bare `catch` (more code, same effect); read the session in a Client Component (adds a client bundle and a flash); `"use cache"` (a session is per user, so not suitable).
- Node: pin `engines.node` to `24.x` in the root, `apps/web` and `e2e/web` package files (CI uses Node 24).
