# SCRUM-53: Tidy the SCRUM-23 set browsing Playwright tests

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-53
- **Story ID:** No matching story (follow-up task found in SCRUM-23, story C-03; it is not in the plan or CSV)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

A technical task (type Task, not a user story): fix six small weaknesses in the set browsing Playwright specs and their seed helper.

- Remove the unused `numberedCards` import from the specs that do not use it.
- TC-004: also check the previous-page control on page 2.
- TC-014: compare the opened `/cards/<id>` address with the clicked link's `href`.
- `seedSets`: on a failed request, delete what was already created, so a failed seed leaves no rows.
- TC-010: close browser contexts in a `finally` block.
- Run the seeded specs more than once in CI (`--repeat-each=3`) to check stability.

A comment from the SCRUM-50 regression run says TC-004 failed once and passed 3 of 3 reruns, and that earlier failed runs may have left seeded sets behind.

## 2. User story analysis

Not a user story. It is a test-quality chore with no user-facing outcome, so the INVEST check is skipped. Its purpose is more reliable, stronger tests for SCRUM-23.

- Main flow: edit the specs and helper, run them locally against a local Supabase, add the repeat run to CI.
- Edge cases: a seed that fails halfway (game created, sets created, products fail); a seed into an existing game (`ownsGame` false, the game must not be deleted); `repeat-each` combined with unique tags (each run uses `uniqueTag`, so repeats do not collide); the CI `retries: 1` can hide flakiness in a repeat run.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | Unused `numberedCards` import removed | Clear | Unused in `tickets/SCRUM-23/` TC-006, 007, 009, 014, 016, 019. Other specs use it. |
| 2 | TC-004 checks previous-page control on page 2 | Clear | Use the existing `SetsPage` page object; add a locator if missing. |
| 3 | TC-014 compares the URL with the link `href` | Clear | Read `href` before clicking; assert the URL path equals it. |
| 4 | `seedSets` cleans up on failure | Clear | Wrap steps in try/catch, call `removeSets` for what exists, rethrow. Must not delete a pre-existing game. |
| 5 | TC-010 closes contexts in `finally` | Clear | |
| 6 | Run seeded specs more than once in CI | Ambiguous | "for example `--repeat-each=3`": which specs, and whether a separate step or the whole run. Proposal: one extra step in `e2e-web` running the seeded specs with `--repeat-each=3 --retries=0`. |
| 7 | Specs pass in the `e2e-web` CI job | Clear | |
| 8 | No test skipped, loosened or removed | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-23 C-03 Sets browsing | Jira link (Relates) | Done | None; the specs exist on `dev`. |
| SCRUM-50, 51, 52 | Comment, git log | Done (SCRUM-52 merged in PR #46) | None. Specs from 51 and 52 import `numberedCards` and use it. |
| Docker / local Supabase | CLAUDE.md | Needed for a local run; CI has it | Does not block; CI can verify. |

This ticket blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD

None found. The ticket is not in the plan or CSV (follow-up work), so `backlog-sync.test.ts` is not affected. It is in sprint S1 in Jira.

## 6. Technical approach and subtasks

1. Remove the unused import in the six specs above. Check: `npm run lint` and `npm run typecheck` in `e2e/web`.
2. TC-004 in `regression/sets/sets-list.spec.ts`: after going to page 2, assert the previous-page link is visible (and, if the page object has no locator, add one).
3. TC-014: read the `href` of the first card link, click it, assert the URL path equals it.
4. `helpers/browse-seed.ts`: wrap `seedSets` so any failure after the first creation calls `removeSets` on what was made so far (track game id, set ids, ownsGame as they are created), then rethrows. Also make `removeSets` tolerate partial state.
5. TC-010: create contexts in a `try`/`finally` that closes them.
6. CI: add a step to `e2e-web` that runs the seeded specs with `--repeat-each=3`. Keep the normal run as it is.
7. Run the e2e suite locally if Docker is available; otherwise rely on CI.

Size: about 1 to 2 points of work. Jira has no points.

## 7. Risks and open questions

1. Which specs and what settings should the repeat run use? (Proposal in criterion 6; the ticket says "for example".)
2. A repeat run of every seeded spec may lengthen CI noticeably; limit it to the seeded specs under `regression/sets` and `tickets/SCRUM-23`.
3. The TC-004 flake in the comment may have another cause (for example other 2000-dated sets from parallel specs). The repeat run should show it; if it still flakes, raise a separate bug.

## 8. Verdict

Ready to start. All blockers are done, and the open question has a sensible default that can be settled during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
None

### Needs owner
None

### Auto-accepted
- Which specs and settings the CI repeat run uses (criterion 6) → add one extra step in the `e2e-web` job that runs only the seeded specs under `regression/sets` and `tickets/SCRUM-23` with `--repeat-each=3 --retries=0`; keep the normal run unchanged.
- If the TC-004 flake still appears in the repeat run → record it as a separate bug; do not widen this ticket.
- `seedSets` cleanup → on failure remove only what this call created (never a pre-existing game, `ownsGame` false), then rethrow.

### Notes
- Jira facts verified: Task, Backlog, one comment (SCRUM-50 TC-004 flake), only link is SCRUM-23 (Done). Six specs import `numberedCards` without using it, as the report says.
- The ticket is in sprint S1 in Jira but not in the plan or CSV; no sync impact.

### Owner answers
(Left for the owner. Keep whatever is written here.)
