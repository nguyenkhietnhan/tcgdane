# Quickstart: validate SCRUM-48

Prerequisites: Node.js 24; Docker for the database step.

1. From the root: `npm ci`, then `npx playwright install chromium`.
2. With no Supabase variables set, run `npm run e2e`. The app starts by itself, 2 tests pass (`SCRUM-18 TC-008`, `SCRUM-18 TC-009`) and the app stops.
3. Start `npm run dev`, then run `npm run e2e` again: no second app is started.
4. `npm test` runs only the Vitest files; `npm run e2e` runs only the Playwright specs.
5. `git status` shows no `playwright-report/` or `test-results/` after a run.
6. Temporarily change one assertion in the spec: the run fails and leaves a screenshot in `e2e/web/test-results/`. Undo it.
7. CI: `gh pr checks <PR>` lists `e2e-web` next to `checks` and `database`, and it passes. A temporary broken assertion pushed to the ticket branch makes it fail and upload the report; the undo commit makes it pass again.
8. Docs: `e2e/web/CLAUDE.md`, the root `CLAUDE.md` and `README.md` list the commands.

Test cases: `planning/testcases/SCRUM-48_TestCases.md`.
