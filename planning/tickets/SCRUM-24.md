# SCRUM-24: C-04 Item detail, basic

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-24
- **Story ID:** C-04
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

A visitor can open a card page at `/cards/<id>`. It shows the card image, its set, number, rarity and every variant (finish, such as Normal, Holofoil, Reverse Holofoil). The set name links back to the set page. A price section exists but only as a placeholder; real prices come later (P-04).

## 2. User story analysis

- **Who, what, why:** a user wants a card page. The benefit clause is missing (small gap, not blocking).
- **Format:** "As a user, I want a card page." Partial.

| Criterion | Result | Reason |
|---|---|---|
| Independent | Pass | Needs only C-01 (Done). |
| Negotiable | Pass | Layout is open. |
| Valuable | Pass | Target of every search and set link; blocks P-04 and H-09. |
| Estimable | Pass | 3 points. |
| Small | Pass | One page, two queries. |
| Testable | Partial | "All variants" and "placeholder" need concrete wording; see section 3. |

- **Main flow:** from search (C-02) or a set page (C-03), the user opens `/cards/<id>`. The page shows image, name, set (linked to `/sets/<code>`), number, rarity, a variants list and a price placeholder.
- **Edge cases:** unknown or non-numeric id (404); the id is a sealed product (not a card); no image; no number or rarity; a card with no variants; database error; a very long variant list.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Shows image, set, number, rarity | Clear | Proposal: also show name. Missing image shows a neutral placeholder; missing number or rarity is omitted or shown as a dash. |
| 2 | Shows all variants | Ambiguous | Which fields? Proposal: one row per variant with finish and language (graded variants are not in the MVP catalog, D18; show grade if present). |
| 3 | Links back to the set | Clear | Link to `/sets/<code>`. |
| 4 | A price section placeholder exists | Ambiguous | Proposal: a section headed "Prices" with a short "Prices coming soon" text and no numbers. P-04 replaces it. |
| M1 | Not-found and error states | Missing | Unknown id or sealed product gives `notFound()`; database errors use `ErrorState`. |
| M2 | Public access | Missing | Guests may view (A-03). Catalog tables are readable by `anon`. |
| M3 | Page metadata | Missing | Title with card name and set. Small, worth doing. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| C-01 Catalog import (SCRUM-21) | Jira link, plan, CSV | Done | None. Schema and importer exist. |
| C-02 Search, C-03 Sets | Plan | Done / in repo | Already link to `/cards/<id>`; they work once this ships. |
| Imported data in the target database | Implied | Unknown | Needed to see a page. Does not block coding. |

This ticket blocks P-04 (SCRUM-28) and H-09 (SCRUM-39). It is a Must for v0.2.0.

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira, plan and CSV agree: S1, 3 points, Must, depends on C-01.

## 6. Technical approach and subtasks

Current state: `/cards/` has no route. `product` has `set_id`, `type`, `name`, `number`, `rarity`, `image_url`; `variant` has `product_id`, `finish`, `language`, `grade_*`. All are readable by `anon`. `src/lib/browse/queries.ts` has set queries using RPC and the Supabase client; `CardGrid` and `SearchPanel` already link to `/cards/<id>`.

1. Add `getCard(id)` to `src/lib/browse/queries.ts` (or a new `card.ts`): product with its set (code, name) and variants, `type = 'card'` only; returns null if not found. Validate that the id is a positive integer. Unit-test the id parser and row mapping.
2. Build `src/app/cards/[id]/page.tsx` (public): image, name, set link, number, rarity, variants list, price placeholder section. `notFound()` for a bad id, unknown card or sealed product. `generateMetadata` for the title.
3. Reuse `Loading`, `ErrorState`, `EmptyState` (no variants shown as a message). Report errors to Sentry without personal data.
4. Tests: Vitest for helpers; no database change, so no pgTAP.
5. Update `apps/web/CLAUDE.md` and root `CLAUDE.md` state lines.

Size: 3 points looks right. Read `node_modules/next/dist/docs/` for Next.js 16 Cache Components before writing data fetching.

## 7. Risks and open questions

1. Variant fields shown (proposal: finish and language; grade if present).
2. Price placeholder wording (proposal above).
3. Sealed products: the proposal gives 404 for the card page; sealed pages are not in the MVP browsing.
4. Image host: `CardGrid` uses a plain `<img>` because no remote image loader is configured; keep the same approach.

## 8. Verdict

**Ready to start.** The only dependency (C-01) is Done and the schema supports the work. The ambiguities are minor and can be settled in clarify with the proposals above.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Variant fields shown → one row per variant with finish and language, plus grade if present.
- Price placeholder wording → a "Prices" section with "Prices coming soon" and no numbers; P-04 replaces it.
- Sealed products on the card page → `notFound()`; only `type = 'card'` is shown.
- Missing image, number or rarity → neutral image placeholder; number and rarity omitted or shown as a dash.
- Extra items (name shown, page metadata, not-found and error states, public access) → included; they fill gaps the goal already needs, no scope change.
- Image host → plain `<img>` as in `CardGrid`.

### Notes
- Jira, plan and CSV agree (S1, 3 points, Must, depends on C-01, which is Done). SCRUM-28 and SCRUM-39 are blocked by this ticket. The ticket has no comments.
- The Jira ticket is still in Backlog although the sprint is active. This does not affect the work.

### Owner answers
(Left for the owner. Keep whatever is written here.)
