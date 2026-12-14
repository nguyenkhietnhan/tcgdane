# SCRUM-55: Tidy the SCRUM-24 card page Playwright tests

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-55
- **Story ID:** No matching story (unplanned polish found in the Playwright review of SCRUM-24 / C-04, PR #38)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for
Four small edits to the SCRUM-24 card page e2e tests and docs:
- TC-006: steps 1 and 2 (`/cards/abc`, `/cards/0`) need no database, but the whole file skips without seed variables. Split so those always run; only the unknown-id step skips.
- TC-004 (regression `card-page.spec.ts`): "no price figures" only checks no `$`. Also check no `USD`, no `VND`, and no digits in the Prices section.
- TC-005: the test case allows "omitted or shown as a dash", the test accepts only omitted. Add a comment saying so, or accept both.
- `e2e/web/CLAUDE.md`: one line saying card page tests reuse `helpers/browse-seed.ts` with `variants` and `ids`.

## 2. User story analysis
- **Type:** Technical task (test and docs polish), no user-facing outcome. User story format and INVEST skipped.
- **Purpose:** Better coverage and stability of existing tests, and an accurate suite guide.
- **Main flow:** Edit four files, run typecheck, run the card page specs.
- **Edge cases:**
  - TC-006 split: the always-run test must not call the seed helper; the skipped one keeps `test.skip(!seedConfigured)` scoped to itself (not file-wide), and the file's `seedConfigured` import must still be used.
  - TC-004 "no digits in the Prices section": scope to the Prices section only, not `main` (the page shows number "4" and the set name). Needs a locator for the section; check `pages/card.page.ts`.
  - Regression suite file must keep its one-test-per-case traceability.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | TC-006 steps 1-2 run without seed variables; step 3 skips without them | Clear | |
| 2 | TC-004 also asserts no `USD`, no `VND`, no digits in Prices section | Clear | Section locator may need adding to the page object. |
| 3 | TC-005: comment notes dash is allowed, or test accepts both | Ambiguous | Two readings given by the ticket. Proposal: keep omitted-only plus a comment (simplest; a dash would be a separate design change). |
| 4 | `e2e/web/CLAUDE.md` has one line on `browse-seed.ts` with `variants` and `ids` | Clear | |
| 5 | `npm run typecheck -w @tcgdane/e2e-web` passes | Clear | |
| 6 | Card page tests still pass in CI | Clear | Needs the `e2e-web` job (seed variables in CI). Not a required check. |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-24 (C-04 card page) | Jira link (Relates) | Done | None, tests already on `dev` |

Blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD
None found. Not in the plan or CSV (unplanned Low follow-up); no entry required. It sits in sprint S1 in Jira.

## 6. Technical approach and subtasks
1. TC-006: remove file-level skip; put `test.skip(!seedConfigured, ...)` inside the step 3 test, or split into two tests (`TC-006` steps 1-2 always, step 3 skipped). Keep the one-spec-per-case rule from `e2e/web/CLAUDE.md` in mind: prefer one test with step 3 guarded by `test.skip` inside the step is not possible mid-test, so use two tests in the same file named for TC-006 (a/b).
2. TC-004: add `USD`/`VND` `not.toContainText` and a regex `/\d/` negative check on the Prices section locator.
3. TC-005: add comment on omitted vs dash.
4. `e2e/web/CLAUDE.md`: add the one line.
5. Run `npm run typecheck -w @tcgdane/e2e-web`, lint, and the card specs if the seed variables are available locally; otherwise rely on CI.
Size: well under 1 point. Estimate: none set.

## 7. Risks and open questions
1. TC-005 option (comment vs accept both). Proposal: comment only. Does not block.
2. Digit check may fail if the placeholder text ever contains digits ("Prices coming soon" has none). Low risk.
3. Without local Supabase seed variables the card specs cannot run locally; CI is the check.

## 8. Verdict
Ready to start. No dependencies, scope is clear, remaining choices are small and have a proposed default.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- TC-005: comment or accept both? -> Keep the omitted-only assertion and add a comment saying the test case also allows a dash. This is a choice about how a criterion is tested; no scope or PRD change.
- TC-006 split -> Two tests in the same file: steps 1-2 always run (no seed helper), step 3 has its own `test.skip(!seedConfigured, ...)` scoped to that test. Test structure only.
- TC-004 digits check -> Add a locator for the Prices section (page object) and assert no USD, no VND and no digits there. Test detail only.

### Notes
- Section 6 item 1 is worded confusingly; the intended result is two tests (a/b) for TC-006.
- Ticket is not in the plan or CSV; no sync entry needed (unplanned Low follow-up, as with similar polish tickets).

### Owner answers
(Left for the owner. Keep whatever is written here.)
