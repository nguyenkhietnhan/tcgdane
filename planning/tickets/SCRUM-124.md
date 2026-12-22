# SCRUM-124: D-02a Data access layer: catalog, search and FX reads on a Postgres client

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-124
- **Story ID:** D-02a
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## Changes since last analysis

Previous: 2026-12-23, "Not ready". The auto review (round 1) found a missed money risk and that the open questions can be settled from PRD v4 M11 and inside this ticket. Both are fixed below.

## 1. What the ticket asks for

The public pages (sets, set, card, search) and the rate reads take their data from the local PostgreSQL through our own module `src/lib/db/`, not from Supabase. Pages look and behave as before.

## 2. User story analysis

A visitor wants the catalog pages to work as before. It is technical work with no new behaviour, so the INVEST check is skipped. Main flow: browse sets, open a set and a card, search. Edge cases: empty catalog, unknown set or card, database not running, a build on a machine without a database.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | `src/lib/db/` has a pool and helpers; catalog reads, `list_sets`, `list_set_cards`, `search_cards`, the card page and FX/currency reads use it, with no `@supabase` import in those files | Ambiguous | The card page and search route also read the signed-in user and their currency through Supabase. Proposal: "those files" means the catalog and rate modules; user reads stay until D-02b and A-01. |
| 2 | `search_cards` p95 under 500 ms on the local catalog (`search:bench` pointed at the local database) | Ambiguous | The script is `time:search`. The local catalog is empty and the import job moves in J-01, so test data has to be made. |
| 3 | Existing tests for these areas pass | Clear | They mock Supabase, so they need rewriting for the new client. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-123 (D-01) | Jira link | Done (PR #87) | None |
| SCRUM-126 (A-01 sign-in) | Implied | Backlog, Sprint 2 | Blocks SCRUM-125, not this ticket's code. See section 7 |
| Catalog data in the local database | Implied (J-01) | Not available | Blocks only the speed check |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD / CLAUDE.md says | Recommended |
|---|---|---|---|---|
| Old app | App code reads the local database | Phase 2 moves one area at a time | v4 M11 (Confirmed): the Vercel and Supabase app stays untouched as the fallback. `main`, which Vercel deploys, is updated from `dev` | Owner decides how `main` is kept safe |
| Order | SCRUM-125 removes every Supabase import | A-01 is phase 3, Sprint 2 | n/a | A-01 before SCRUM-125 |

## 6. Technical approach and subtasks

- `src/lib/db/`: a pool from `DATABASE_URL` and a read helper that runs as role `anon`.
- Move `browse/queries.ts`, `browse/card.ts`, `search/row-prices.ts`, the search route and the card page's reads.
- Rate reads: the card page and search route read from the new client. Holding code (`cards/[id]/actions.ts`, `portfolio/[id]/actions.ts`, both portfolio pages) keeps reading the Supabase rate until SCRUM-125, because a converted amount is stored for good (D19).
- The card page shows "Adding to a portfolio is unavailable right now." to a signed-in collector until SCRUM-125, so a local card id is never saved to Supabase.
- A repeatable script fills a local test catalog (local database only); point `time:search` at it; rewrite the affected tests.

8 points looks right.

## 7. Risks and open questions

No open question for this ticket.

1. `dev` must not be merged into `main` until cutover (M11): Vercel has no `DATABASE_URL`. Say so in the pull request.
2. Adding a card to a portfolio from the card page is off on `dev` until SCRUM-125.
3. Browser tests seed Supabase and no longer match the catalog pages (T-01).
4. Note for SCRUM-125: "no `@supabase` import remains in `apps/web/src`" cannot be met before A-01 (SCRUM-126). The owner chooses the order or the criterion then.

## 8. Verdict

**Ready to start.** SCRUM-123 is Done and the open points are settled above and in section 9.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 2

### Defects
None (both round 1 defects are fixed in sections 1-8).

### Needs owner
None

### Auto-accepted
- Releasing `dev` to the fallback app → `dev` is not merged into `main` until the cutover (M11). Say so in the pull request description. The merge into `dev` goes ahead.
- Catalog in the local database, collections in Supabase → until SCRUM-125, the card page's "Add to portfolio" part shows the existing "Adding to a portfolio is unavailable right now." message to a signed-in collector instead of the form (a signed-out visitor still gets the sign-in prompt), so a local card id is never saved to Supabase.
- Rate reads of holding code → `cards/[id]/actions.ts`, `portfolio/[id]/actions.ts` and the portfolio pages keep reading the rate from Supabase until SCRUM-125.
- Meaning of "those files" in criterion 1 → the catalog, search and rate read modules, the card page and the search route have no `@supabase` import (direct or through `@/lib/supabase/server`). The signed-in user and their profile currency (`currency-server.ts`, `AddHolding.tsx`) stay on Supabase until A-01 and SCRUM-125.
- "`search:bench`" → the existing `time:search` script, pointed at the local database as a visitor (role `anon`).
- No local catalog yet → a repeatable script fills the local database with test data about the size of the real catalog; it refuses any database that is not on this computer. The test data includes prices and USD/VND rates, so card pages and search can be checked in both currencies. The pull request says the speed was measured on test data.
- Browser tests seed Supabase → they are left to T-01; the pull request says they no longer match the catalog pages.

### Notes
- Before SCRUM-125: its "no `@supabase` import remains in `apps/web/src`" criterion cannot be met while sign-in, sign-up, reset and `proxy.ts` are Supabase (A-01, SCRUM-126, Sprint 2), and a Supabase user has no `app_user` row. Confirmed in the code and the Jira criteria. The owner asked for the order 123, 124, 125, so the order (A-01 first) or the criterion needs their answer at SCRUM-125. It does not block SCRUM-124.
- Pages that read through `pg` no longer touch cookies; with `cacheComponents` they must still not query the database during `next build`.
- Minor: a local card id would only be saved to Supabase if both the variant id and product id happened to match there; otherwise the save is refused. Also, a push to `dev` runs no `e2e-web` job; it fails only if run by hand or on `main`.
- Until SCRUM-125, portfolio pages on `dev` link to cards by Supabase id, which the card page now looks up in the local database, so a link can show another card or "not found". Nothing is written through it.
- Section 5's "Recommended" cell for the old app still says the owner decides; section 7 and the auto-accepted line on `main` replace it.

### Owner answers
(Left for the owner. Keep whatever is written here.)
