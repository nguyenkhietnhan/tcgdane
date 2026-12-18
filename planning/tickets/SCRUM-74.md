# SCRUM-74: [Sets] Sets pagination e2e test is flaky: page 2 repeats sets from page 1

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-74
- **Story ID:** No matching story (Bug found in SCRUM-73)
- **Analyzed:** 2026-12-17
- **Verdict:** Ready to start

## 1. What the ticket asks for

The browser test `SCRUM-23 TC-004` checks that page 1 and page 2 of the Sets list share no set. Other tests add sets to the same database at the same time, so a set can move from page 1 to page 2 between the two reads and the test fails. Make the test run when nothing else is adding sets, in both CI test steps, and keep its check strict. This is test and CI work only; the app is not wrong.

## 2. User story analysis

This is a technical bug in the test suite, not a user story: no user-facing outcome. The user story format and INVEST check are skipped.

- What it is for: a red `e2e-web` job should mean a real problem. The ticket's description says this test caused 10 of 12 failed attempts in the last 60 CI runs.
- Main flow: run all other tests, then run TC-004 alone, one copy at a time, and report its result with the rest.
- Edge cases:
  - `--repeat-each=3` must not run three copies of TC-004 at once, because each copy seeds 26 sets.
  - A path filter (`regression/sets tickets/SCRUM-23`) and `--project=regression` (the `Regression` workflow) must still include TC-004.
  - A failure in another test should not stop TC-004 from being run, or the run must say clearly that it did not run.
  - Without the Supabase variables the test still skips.

## 3. Acceptance criteria

The ticket has no acceptance criteria field. These come from "Expected result" and "Suggested fix" in the description.

| # | Criterion | Mark | Note |
| --- | --- | --- | --- |
| 1 | Page 1 and page 2 never share a set, every run (SCRUM-74) | Clear | Pass/fail by running the suite repeatedly |
| 2 | TC-004 runs on its own, after the tests that add sets (SCRUM-74) | Clear | Every test that seeds sets, in both projects |
| 3 | This holds in both CI test steps (SCRUM-74) | Clear | "End-to-end tests" and "Repeat the seeded set browsing tests" in `ci.yml` |
| 4 | The check stays strict (SCRUM-74) | Clear | Proposal: remove the 20 s `toPass` retry added in PR 67 |
| 5 | The `Regression` workflow also runs TC-004 alone | Missing | Proposal: yes. It runs `--project=regression` and has the same flaw |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
| --- | --- | --- | --- |
| SCRUM-73 (where it was found) | Jira Relates | Done | None |
| SCRUM-69 (same test) | Jira "is duplicated by" | Done | None |
| PR 67 retry (commit e370672) | SCRUM-74 description | Merged into `dev` | This ticket replaces it |

No blockers. This ticket blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
| --- | --- | --- | --- | --- |
| Unplanned work | Bug in sprint S2 | Not in the backlog | Nothing | Normal for a bug; no plan change |

## 6. Technical approach and subtasks

1. Move TC-004 from `e2e/web/regression/sets/sets-list.spec.ts` into its own spec file, keeping its title, and remove the `toPass` retry.
2. In `e2e/web/playwright.config.ts`, give that file its own Playwright project that starts only after the other tests and runs one test at a time. Check that it works with `npm run e2e`, a path filter, `--project=regression`, `--project=tickets` and `--repeat-each=3`.
3. Adjust `.github/workflows/ci.yml` and `regression.yml` only as far as that setup needs.
4. Update `e2e/web/CLAUDE.md` with the rule for tests that must run alone.
5. Run the suite several times to show it is stable (locally if Docker is available, else CI).

Small: under one point. No app, database or dependency change.

## 7. Risks and open questions

1. Playwright project `dependencies` skip the dependent project when a test fails, and path filters do not apply to dependencies. A `teardown` project may fit better. To settle by trying it during implementation; it does not change what is asked.
2. A new test that adds sets is covered automatically, because TC-004 runs after all of them.
3. `run-regression-test` reads `results.json` from one Playwright run, so the workflow should keep producing one report.

## 8. Verdict

**Ready to start.** The cause, the expected result and the suggested fix are stated, and nothing blocks it. The remaining choice (how to order the tests in Playwright) is a technical one to settle during the work.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-17
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Does the `Regression` workflow also run TC-004 alone? → Yes. TC-004 runs alone and is included in the one report and `results.json` of that workflow.
- What happens to the 20 s `toPass` retry from PR 67? → Remove it. The no-overlap check between page 1 and page 2 stays, with one read of each page.
- How is TC-004 ordered? → Move it to its own spec file in `e2e/web/regression/sets/`, keeping its title. It runs with one worker, after every test that adds sets in both the `tickets` and `regression` projects, also when one of those fails. The `regression` project must not also pick it up in parallel. Prefer a Playwright `teardown` project; any other mechanism that meets these points is acceptable.
- How often does TC-004 run in the repeat step? → At least once, never two copies at the same time. It does not have to run three times.

### Notes
- Playwright 1.66 applies `--repeat-each` only to top-level projects, and runs a dependency or teardown project in full whatever the path filter says (`node_modules/playwright/lib/runner/index.js`). With a `teardown` project, TC-004 therefore runs once in the repeat step, and also runs on filtered runs such as `tickets/SCRUM-19`. Subtask 5 (several separate runs) is what shows that it is stable.
- SCRUM-69, which the SCRUM-74 comment of 2026-12-17 left to the owner, is already Done in Jira.
- SCRUM-74 is not in the backlog CSV; it is an unplanned bug, so no plan change is needed.

### Owner answers
(Left for the owner. Keep whatever is written here.)
