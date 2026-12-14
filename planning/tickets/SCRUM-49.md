# SCRUM-49: [Home] Prerender fails on "/" with Date.now() error from Supabase session load

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-49
- **Story ID:** No matching story (a production bug, not in the PRD backlog, sprint plan or CSV)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

- Production logs a runtime error for route `/`: Next.js "encountered the unstable value `Date.now()` while prerendering", raised from the Supabase auth client (`__loadSession` -> `_useSession` -> `_emitInitialSession`). 2 occurrences, 1 user, 2026-12-14 03:57 UTC. The deployment is READY and the page appears to work.
- Expected: `/` renders without the error. The session read happens at request time inside `<Suspense>` (or in a Client Component, or under `"use cache"`).
- Also: pin `engines.node` to `24.x` in `package.json`, because `>=24` auto-upgrades to the next Node major (Vercel build warning).

## 2. User story analysis

- **Type:** Bug (Jira type Bug). The user story format and INVEST check do not apply.
- **Main flow:** find which code on `/` creates a Supabase client or reads the session while the page is being prerendered, move that read to request time, confirm the error is gone, pin Node.
- **Edge cases:**
  - The error may come from other routes too, since the root layout holds the `TopBar`. The ticket only names `/`.
  - Supabase missing or unreachable must still show the signed-out menu (current behaviour).
  - A signed-in user must still see their email in the menu.

## 3. Acceptance criteria

The ticket has no formal criteria; the "Expected result" is used.

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | `/` renders with no "unstable value `Date.now()`" error | Ambiguous | Testable with `npm run build` locally (build prerenders `/`) and with Vercel runtime logs after deploy. Proposal: pass = `next build` and `next start` log no such error for `/` and the other static routes. |
| 2 | The session read happens at request time (Suspense, Client Component or `"use cache"`) | Clear | Any of the three is acceptable; the simplest that fits existing code wins. |
| 3 | `engines.node` is `24.x` | Ambiguous | Two `package.json` files carry `>=24`: the root and `apps/web`. Proposal: pin both. CI already uses `node-version: 24`. |
| 4 | Signed-in, signed-out and Supabase-down states of the account menu still work | Missing | Not in the ticket but needed so the fix does not regress A-02 and A-03. Existing tests cover these. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| Sprint S1 (ends 2026-12-18) | Jira | Active | None. |
| No linked issues | Jira | None | Nothing blocks the start. |
| Production logs (Vercel) | Ticket | Reporter has them | Not needed to start. Confirmation after deploy is a manual step. |

## 5. Conflicts between Jira, sprint plan and PRD

None found. The ticket has no row in the plan or CSV (unplanned bug work), so `backlog-sync` is unaffected.

## 6. Technical approach and subtasks

What the code looks like now (checked on `dev`):

- `apps/web/src/components/shell/TopBar.tsx` already reads the user in `AccountSlot` (`createClient()` then `auth.getUser()`) behind `<Suspense fallback={<AccountMenu />}>`, wrapped in `try { } catch { }`.
- `apps/web/src/lib/supabase/server.ts` does `await cookies()` before creating the client.
- Only the `TopBar` and the proxy (`src/proxy.ts`, runs per request, not at prerender) touch the session on `/`.
- Production ran commit `290a42e`; `TopBar` has changed since only by adding `SearchBox`. So the cause may still be present on `dev`, or may already be gone. **Unknown** until reproduced.

Likely cause (a proposal, not confirmed): the bare `catch {}` in `AccountSlot` can swallow the error Next.js throws to stop a prerender at a dynamic API, so rendering continues down into `getUser()` and hits `Date.now()` in the Supabase client. Subtasks:

1. Reproduce: `npm run build` (needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set, as in production) and look for the error on `/` and other routes. Record the result.
2. Fix at the cause. Options, simplest first: (a) call `await connection()` (from `next/server`) before `createClient()` in `AccountSlot`, so it is always deferred to request time, and keep the catch away from it; (b) rethrow Next.js control-flow errors in the catch; (c) read the session in a Client Component. Keep the signed-out fallback when Supabase is missing.
3. Add a Vitest test if the logic can be tested without a DOM (for example the catch must not hide prerender signals), or a regression note if not testable. Run `npm run lint`, `npm run typecheck`, `npm test`.
4. Pin `engines.node` to `24.x` in the root and `apps/web` `package.json`. Check `npm ci` still works on Node 24 and that CI (`node-version: 24`) is unaffected.
5. Update `apps/web/CLAUDE.md` (the top bar line) if the account slot design changes.

Size: about 1 to 2 points (the ticket has none). The main cost is reproducing.

## 7. Risks and open questions

1. Is the bug reproducible on current `dev`? If `npm run build` is clean, the fix may be only the Node pin plus a guard against regression. Settle during the work.
2. Does the same error happen on other routes (`/sets`, `/cards/[id]`)? Check in the same build.
3. Production confirmation needs a deploy and a look at Vercel runtime errors; that is a manual step for the owner.
4. Severity is Medium and the ticket says user impact is unconfirmed; no need to hurry past the tests.

## 8. Verdict

Ready to start. Nothing blocks it, the code location is known, and the open questions are answered by reproducing the build during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
None

### Needs owner
None

### Auto-accepted
- Pass condition for criterion 1 → `next build` and `next start` log no "unstable value Date.now()" error for `/` and the other routes.
- Pin `engines.node` to `24.x` in the root and `apps/web` `package.json` (and in `e2e/web/package.json`, see Notes) → accepted; CI already uses Node 24.
- Criterion 4 (signed-in, signed-out and Supabase-down account menu states keep working) → accepted as an added regression check. It fills a gap the bug fix itself needs, so it is not a scope change.
- Fix option (a), `await connection()` before `createClient()` in `AccountSlot`, with option (b) as the fallback → accepted. It is a code-level choice that is cheap to change.

### Notes
- Section 3 says two `package.json` files carry `>=24`. There are three: the root, `apps/web` and `e2e/web/package.json`. The e2e one is not deployed. Pinning it too keeps the three consistent.
- Jira facts checked: type Bug, status Backlog, sprint S1 active, no comments, no linked issues. The section 1 summary matches the ticket.
- `TopBar.tsx` on the current branch matches the report. `AccountSlot` sits behind Suspense and has a bare `catch {}`.

### Owner answers
(Left for the owner. Keep whatever is written here.)
