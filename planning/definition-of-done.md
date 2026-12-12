# Definition of Done

A ticket is **Done** only when every item below holds. The rules come from the sprint plan (`planning/tcgdane-sprint-plan.md`, section 0) and from the constitution (`.specify/memory/constitution.md`, Development Workflow and Quality Gates). If this page and the constitution ever differ, the constitution wins.

## Done checklist

| # | Item | How it is checked |
|---|---|---|
| 1 | Acceptance criteria are met | Each criterion of the story in the sprint plan is shown to pass, by a test or a written manual check in the pull request. |
| 2 | CI is green | The GitHub Actions checks on the pull request pass: lint, type check, tests, and the `database` job. |
| 3 | Deployed to preview | The Vercel preview for the pull request builds and opens (`scripts/check-preview.sh [PR number]`). |
| 4 | No new Sentry errors | The Sentry issue list shows no new error from the preview or the change. |
| 5 | Analytics event added where the PRD lists one | Check PRD section 13 for the story. The event is sent and named as listed. *Applies once analytics exists.* There is no analytics tool yet, so skip this item until there is one. |

## Board columns

The board has six columns, in this order:

1. **Backlog**: planned, not in a sprint.
2. **To Do**: in the current sprint, not started.
3. **In Progress**: being built on its branch `tickets/<KEY>`.
4. **Code Review**: self-review of the diff, plus CI lint and type check green.
5. **In Testing**: automated tests pass, plus a manual smoke test on the preview deploy.
6. **Done**: every item in the checklist above holds.

## Keeping the backlog consistent

A change to a story's sprint, points, dependencies or status is made in both `planning/tcgdane-sprint-plan.md` and `planning/tcgdane-backlog.csv`. The test `apps/web/tests/backlog-sync.test.ts` fails when the two disagree.
