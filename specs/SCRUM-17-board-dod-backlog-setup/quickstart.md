# Quickstart: SCRUM-17

1. `npm ci`, then `npm test -- tests/backlog-sync.test.ts`. Expect: pass. Edit one point value in the CSV only, rerun, expect a failure naming the story; undo the edit.
2. `npm run lint`, `npm run typecheck`, `npm test`. Expect: all pass.
3. Open `planning/definition-of-done.md`. Expect: items with checks, six column names, the analytics note.
4. Follow the DoD link in `README.md`, `CLAUDE.md` and `planning/tcgdane-sprint-plan.md`. Expect: the same document.
5. Compare plan, CSV and Jira for the 34 stories. Expect: no differences left (see the PR table).
