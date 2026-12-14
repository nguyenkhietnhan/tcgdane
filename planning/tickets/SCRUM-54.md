# SCRUM-54: [Card page] Fetch the card once per request, not twice

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-54
- **Story ID:** No matching story (unplanned improvement found in review of SCRUM-24 / C-04, PR #38)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for
`generateMetadata` and the page component in `apps/web/src/app/cards/[id]/page.tsx` both call `getCard`, so each card view runs the same database query twice. Wrap `getCard` in React `cache` so both calls in one request share one query. No visible change for visitors.

## 2. User story analysis
- **Type:** Technical improvement, not a user story. It has no user-facing outcome of its own (Jira label `improvement`, priority Low), so the user story format and INVEST check are skipped.
- **Purpose:** Halve database reads on card pages (free-tier constraint, CLAUDE.md).
- **Main flow:** Request `/cards/<id>` -> metadata and page both call `getCard(id)` -> one query runs -> title and content show the same card.
- **Edge cases:**
  - Failed read: `generateMetadata` catches the error (generic title), the page lets it throw to `error.tsx`. With `cache`, a rejected promise is shared too, so the page must still throw. Behaviour must not change.
  - Unknown id or sealed product: both get `null`, page calls `notFound()`.
  - Bad id: `parseCardId` returns null before `getCard`, no query at all.
  - Two requests for the same id must not share results (`cache` is per request).

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | A card view runs one catalog query instead of two | Clear | Testable by counting calls to the Supabase client for two `getCard` calls with the same id. Caveat: React `cache` is a pass-through outside a React server render, so a plain Vitest call may not show deduplication. Propose a test that mocks `react`'s `cache` or renders through the real route (Playwright cannot count queries). Settle during the work. |
| 2 | Page title and content still show the same card | Clear | Existing behaviour; check with existing tests and a manual or e2e look. |
| 3 | Unit tests, lint and type check pass | Clear | `npm test`, `npm run lint`, `npm run typecheck`. |

Missing (proposal, not agreed): failed-read behaviour stays as today (title falls back, page reaches the error boundary). Covered under criterion 2 in practice.

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-24 (C-04 card page) | Jira description | Done (code on `dev`) | None, already built |

Blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD
None found. The ticket has no entry in the plan or CSV (unplanned follow-up); adding it to the backlog is not required for a Low improvement. PRD constraint "free tiers only" supports it.

## 6. Technical approach and subtasks
1. In `apps/web/src/lib/browse/card.ts`, import `cache` from `react` and export `getCard = cache(async (id: number) => ...)`. Keep the signature and the doc comment. The argument is a number, so `cache` keys on it correctly.
2. Leave `page.tsx` as is (both callers already use `getCard`).
3. Add a unit test in `apps/web/tests/` showing two calls with the same id run one query (mock `@/lib/supabase/server` and `react`'s `cache` if needed) and that a different id runs another.
4. Update the C-04 line in `apps/web/CLAUDE.md` to say `getCard` is wrapped in `cache`.
5. Run lint, typecheck, tests.

Size: about 1 point or less; trivial.

## 7. Risks and open questions
1. How to prove deduplication in a no-DOM Vitest run, since `cache` does nothing outside a request (low impact, settle while writing the test).
2. Next.js 16 `cacheComponents`: confirm in `node_modules/next/dist/docs/` that React `cache` dedupes between `generateMetadata` and the page (it is the documented pattern for this).

## 8. Verdict
**Ready to start.** Small, no blockers, acceptance criteria are testable; the two questions can be settled during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How to prove deduplication in no-DOM Vitest (React `cache` is a pass-through outside a request) → Mock `react`'s `cache` with a simple memoizing wrapper in the unit test, and mock `@/lib/supabase/server`; assert one query for two calls with the same id and a second query for a different id.
- Failed-read behaviour (missing criterion) → Keep as today: `generateMetadata` catches and falls back to the generic title, the page throws to `error.tsx`; add a test that a rejected read still rejects.
- Update the C-04 line in `apps/web/CLAUDE.md` to say `getCard` is wrapped in `cache` → accepted.
- Confirm in `node_modules/next/dist/docs/` that React `cache` dedupes between `generateMetadata` and the page under `cacheComponents` → accepted, part of the work.

### Notes
- The ticket has no entry in the sprint plan or CSV. That is fine for a Low improvement and needs no change there.
- The Jira sprint is S1 (active, ends 2026-12-18). This does not affect the work.

### Owner answers
(Left for the owner. Keep whatever is written here.)
