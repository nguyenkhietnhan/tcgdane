# SCRUM-23: C-03 Sets browsing

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-23
- **Story ID:** C-03
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

A visitor can open the Sets page and see all Pokémon sets, newest release first. Opening a set shows the cards in that set. Long lists are split into pages or load more as the user scrolls.

## 2. User story analysis

- **Who, what, why:** a user wants to browse the catalog by set. The "so that" is missing (small gap; not blocking).
- **Format:** "As a user, I want to browse by set." Partial: no benefit clause.

| Criterion | Result | Reason |
|---|---|---|
| Independent | Pass | Only needs C-01 (Done). |
| Negotiable | Pass | Pagination vs infinite scroll is left open. |
| Valuable | Pass | Main way to browse without a query. |
| Estimable | Pass | 3 points. |
| Small | Pass | Two pages and two queries. |
| Testable | Partial | "Works" is vague for pagination; see section 3. |

- **Main flow:** `/sets` lists sets, newest first, and each set links to a set page. The set page shows its cards (image, name, number, rarity) in pages. Each card links to `/cards/<id>` (page built in C-04).
- **Edge cases:** a set with no release date; a set with no cards; an unknown set code (404); a page number past the end; two sets sharing a release date; sealed products (`product.type = 'sealed'`) in a set; database error.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Sets page lists sets by release date | Ambiguous | Direction is not stated. Proposal: newest first. Null dates last. Tie-break by name. |
| 2 | A set page lists its cards | Ambiguous | Card order and whether sealed products appear are not stated. Proposal: cards only (`type = 'card'`), ordered by number (natural order, so "2" comes before "10"). |
| 3 | Pagination or infinite scroll works | Ambiguous | Two options. Proposal: numbered pages via `?page=` (shareable, testable, works without JavaScript). |
| M1 | Empty, error and not-found states | Missing | Reuse `EmptyState` and `ErrorState`; unknown set code gives `not-found`. |
| M2 | Public access | Missing | Guests can browse (A-03). Catalog tables are already readable by `anon`. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| C-01 Catalog import (SCRUM-21) | Jira link, plan, CSV | Done | None. Schema and importer exist. |
| C-04 Card page (`/cards/<id>`) | Plan | Backlog | Does not block. Card links will 404 until C-04 ships; C-02 already links there. |
| Imported data on the target database | Implied | Unknown | Needs sets in the local or hosted database to see results. Does not block coding. |

This ticket blocks nothing in the CSV. It is a Must for v0.2.0.

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira, plan and CSV agree: S1, 3 points, Must, depends on C-01.

## 6. Technical approach and subtasks

Current state: `/sets` is a placeholder (`EmptyState`). `card_set` has `code`, `name` and `release_date`; `product` has `set_id`, `type`, `name`, `number`, `rarity` and `image_url`. All are readable by `anon`.

1. Add `src/lib/catalog/sets.ts` (server-only queries): list sets (release date descending, nulls last, name tie-break) with a card count; get a set by code; list a set's cards with offset and page size. Unit-test the pagination and ordering helpers.
2. Build `/sets` with a card per set (name, release date, card count) linking to `/sets/<code>`.
3. Build `/sets/[code]`: header, card grid, pagination controls (`?page=`), `notFound()` for an unknown code or a page that is out of range, empty state for a set without cards.
4. Add loading and error handling using the shared state components. Report errors to Sentry without personal data.
5. Test: Vitest for the helpers; pgTAP is not needed unless a database function is added. Prefer plain queries through the Supabase client. Use an RPC only if natural number sorting cannot be done otherwise.
6. Update `apps/web/CLAUDE.md` and the root `CLAUDE.md` state.

Size: 3 points looks right. Natural sort of numbers is the only fiddly part.

## 7. Risks and open questions

1. Pagination style (proposal: numbered pages, 24 per page). Settle in clarify.
2. Sort direction and null dates (proposal above).
3. Sealed products: the proposal shows cards only. Sealed products have no place in the MVP browsing.
4. Card links go to `/cards/<id>`, which returns 404 until C-04. Acceptable inside one sprint.
5. Cache Components is on in Next.js 16. Read `node_modules/next/dist/docs/` before writing the data fetching.

## 8. Verdict

**Ready to start.** The only dependency (C-01) is Done and the schema supports the work. The ambiguities are minor and can be settled during clarify with the proposals above.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Sets order -> newest release date first, sets with no date last, ties broken by name.
- Set page content and order -> cards only (`product.type = 'card'`), in natural number order ("2" before "10"); sealed products are not shown.
- Pagination style -> numbered pages via `?page=`, 24 cards per page. An out-of-range page or an unknown set code gives `notFound()`.
- Empty, error and not-found states (M1) -> reuse `EmptyState` and `ErrorState`; errors go to Sentry without personal data.
- Public access (M2) -> guests may browse; `card_set` and `product` are already readable by `anon`, so no database change.
- Card links to `/cards/<id>` -> accepted; they 404 until C-04.

### Notes
- Jira (status Backlog, 3 points, Must, S1, blocked by SCRUM-21 which is Done, no comments), the sprint plan and the CSV agree with the report.
- Next.js 16 Cache Components: read `node_modules/next/dist/docs/` before writing data fetching, as the report says.

### Owner answers
(Left for the owner. Keep whatever is written here.)
