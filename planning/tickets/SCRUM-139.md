# SCRUM-139: UI-06 Sets list and set page with logos and eras

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-139
- **Story ID:** UI-06 (local-first plan, phase 6)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

`/sets` lists sets in groups by era, each with its logo, name, code, card count and release date, newest
first. A set page has a header (logo, era, name, code, date) and a grid of the shared card tile.

## 2. User story analysis

- Who: a collector or guest. What: browse sets with logos. Why: find a set quickly. Format: as a story.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | The tile (SCRUM-136) and our copy of the logos (SCRUM-130) exist. |
| Negotiable | Pass | Layout follows the reference. |
| Valuable | Pass | The way into a set. |
| Estimable | Pass | 5 points. |
| Small | Pass | Two pages. |
| Testable | Pass | Visible behaviour. |

- Main flow: open Sets, scan the eras, open a set, open or add a card.
- Edge cases: a set without a logo, era or date; an empty set; no sets; a bad page; an era that continues on
  the next page; a card without a price.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Sets grouped by era with logo, name, code, card count and date; newest first | Ambiguous | The database has no era. Proposal: store the source's series name (TCGdex `serie`) as `card_set.era`, filled by the importer. |
| 2 | Set page header and a card grid with the shared tile | Clear | The tile shows price, change and the add button. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-136 card tile | plan phase 6 | Done | None |
| SCRUM-130 our copy of logos | plan phase 4 | Done | None |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

Proposals.
- A migration: `card_set.era`, the set import function takes it (an import without one keeps the stored
  value), `list_sets` returns the era and the logo key and keeps an era's sets together, eras ordered by
  their newest set. A set without an era keeps its place by date, under "Other".
- 24 sets a page as today; an era heading repeats when it continues on the next page.
- The set page stays at 24 cards a page in number order, now with tiles (price, change, add).
- Vitest and pgTAP; browser specs updated if the change breaks them.

## 7. Risks and open questions

1. (Settle during work) Existing sets show "Other" until the catalog is imported again (`npm run import:catalog`).

## 8. Verdict

Ready to start. The era is a small addition from the catalog's existing source.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Where does a set's era come from? → A new nullable column `card_set.era` holds the TCGdex series name (`serie.name`), written by the catalog importer through the set import function; an import without a series name keeps the stored value, and a changed era counts as an update. A new migration, no edit of an existing one.
- What does "grouped by era; newest first" mean? → Sets of one era are listed together under its heading, newest release first (no date last, then by name); eras are ordered by their newest set.
- What happens to a set without an era? → It is shown under "Other" and is placed by its own release date (undated last), not gathered with other era-less sets into one block; consecutive era-less sets share one "Other" heading.
- How do eras page? → 24 sets a page as today; an era that continues on the next page repeats its heading.
- What does the set page grid show? → The shared card tile (image, name, number, set, rarity, price, change, add button), 24 cards a page in number order.
- What happens without a logo or date? → The set is still listed and its page still opens; the missing logo or date is left out without a broken image. Logos come only from our own storage (`logo_key`).
- How are existing sets given an era? → By running `npm run import:catalog` again; until then they show "Other". The ticket does not need that run to be finished.
- How is it tested? → Vitest and pgTAP for the era import, `list_sets` and the rendered pages; update browser specs that the change breaks.

### Notes
- The series name is already in the TCGdex set response (`apps/web/tests/catalog/fixtures/set-base1.json`); the type in `apps/web/src/lib/catalog/tcgdex.ts` already has `serie.name`.
- `planning/design/hobbyai-reference.md` also shows an era list with counts on the left and tabs on the set page; neither is in the ticket's criteria.
- `list_sets` changes its return columns, so the migration must drop and recreate it and grant execute again.

### Owner answers
(Left for the owner. Keep whatever is written here.)
