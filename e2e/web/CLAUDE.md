# CLAUDE.md (e2e/web)

Playwright browser tests for the web app in `apps/web`. Paths here are from `e2e/web/`. The root `CLAUDE.md` rules also apply.

## Run

- First time: `npx playwright install chromium` (from the repo root; on Linux add `--with-deps`).
- `npm run db:up` first (Docker: PostgreSQL and the mail inbox), then `npm run e2e` from the repo root. `run-e2e.mjs` builds a throwaway database from `db/migrations`, points the app and the tests at it and drops it afterwards, so local data is untouched (SCRUM-132). The config starts the app itself (`npm run dev` on a free port locally; build and start on port 3000 in CI). To test an app you already run, set `E2E_BASE_URL` and set `E2E_DATABASE_URL` to the database that app reads.
- Pass Playwright flags with the workspace form: `npm run e2e -w @tcgdane/e2e-web -- --project=regression`.
- Type check: `npm run typecheck -w @tcgdane/e2e-web`.
- Output goes to `playwright-report/` and `test-results/` (git-ignored). A failure keeps a screenshot; a retried test (one retry in CI, none locally) keeps a trace. Open a report with `npx playwright show-report e2e/web/playwright-report`.

## Layout

- `tickets/<KEY>/*.spec.ts`: the tests for one ticket's manual test cases (`planning/testcases/<KEY>_TestCases.md`), for example `tickets/SCRUM-18/`. Playwright project `tickets`.
- `regression/<feature>/*.spec.ts`: the regression suite, grouped by feature, not by ticket. Playwright project `regression`. Only cases labelled `regression` in the test case file belong here.
- `regression/<feature>/*.alone.spec.ts`: regression tests that other tests' data would disturb (for example Sets paging). Playwright project `alone`, one worker. It is the teardown of the empty project `run-last-gate`, so it runs after `tickets` and `regression`, also when a test failed, a path filter is given or only one of those projects is selected. Do not solve such a clash with retries. To run one by itself or repeat it: `npx playwright test --project=alone <file> --repeat-each=3` (`--repeat-each` does not repeat it in a run of the other projects). It is also counted in filtered runs, and `--last-failed` finds nothing when it was the only failure, so rerun it with `--project=alone`.
- A ticket test that stores data other tests must not see (such as exchange rates) is also named `*.alone.spec.ts` under `tickets/<KEY>/`; project `alone` runs it too, except when `E2E_REGRESSION_ONLY` is set (the `Regression` workflow).
- Only `*.spec.ts` files are run. Vitest (`apps/web/tests/**/*.test.ts`) never sees them, and Playwright never sees Vitest files.
- Promote, don't duplicate: when a ticket test is labelled `regression`, `git mv` it from `tickets/<KEY>/` to `regression/<feature>/`. Keep its title (ticket key and TC ID). Page objects, fixtures and helpers stay shared at the top; import them, never copy them.
- Run one suite: `npx playwright test --project=regression` or `--project=tickets` (from `e2e/web`). One ticket: `npx playwright test tickets/SCRUM-18`.
- `pages/*.page.ts`: one page object per page: locators and actions, no test decisions.
- `fixtures/`, `helpers/`: shared setup and utilities (empty for now).
- Saved sign-in state would go in `.auth/` (git-ignored); none is saved yet, and tests that need an account create one (see `fixtures/portfolio.ts`).

## Conventions

- Every test title starts with the ticket key and the manual test case ID from `planning/testcases/`, for example `SCRUM-18 TC-008: ...`. The ID must exist in that file. A test without one is not allowed. The ticket key is part of the title because TC numbers repeat between tickets.
- Assert the visible text a user sees, written out in the spec (not imported from app code), so a copy change is noticed.
- Prefer role and label locators (`getByRole`, `getByLabel`). Use ids only where the app gives no accessible name.
- Test data: never real addresses or secrets. Use `example.com` addresses. A test that creates an account must delete it.
- Keep specs independent: no test depends on another one's result.

## Notes

- Seeding and cleanup go through `helpers/db.ts`: `call("GET|POST|PATCH|DELETE", "table?column=eq.value")` on the test database, as its superuser. Accounts are rows in the sign-in tables (`helpers/account.ts`). No test skips for a missing service.

- Search tests (SCRUM-22) answer `/api/search` with a fake in the browser (`helpers/search-api.ts`), so they need no catalog. TC-008 and TC-017 need real cards: they add and remove their own cards with `helpers/catalog-seed.ts`. Open a menu with `helpers/menu.ts` (`openMenu`) and wait for the search box with `SearchPage.open()`: a click or typing before the page has hydrated does nothing.
- Set browsing tests (SCRUM-23) seed their own sets and cards with `helpers/browse-seed.ts` (`seedSets`, `removeSets`, unique tag per test). Each `seedSets` call makes its own game (`seed.gameSlug`); a set address is `/sets/<game>/<code>`, so `SetsPage.openSet(gameSlug, code)` takes both. To test one code in two games, seed twice with the same `BrowseSet.code` and a different `gameSuffix`. Use `pages/sets.page.ts`. Tests run in parallel against one database, so assert only on your own sets (names carry the tag) and use release dates that keep them near the top (2099) or out of the way (2000). If a request fails part way, `seedSets` removes what it had created (never a game that existed before) and rethrows. The `e2e-web` job runs these specs a second time with `--repeat-each=3 --retries=0` to check they are stable.
- Price and chart tests (SCRUM-28): seed history with `prices` on a seeded variant. `helpers/rate-seed.ts` (`withRates`) stores exchange rates, which other tests expect to be absent, so use it only in `*.alone.spec.ts`. Wait with `CardPage.chartReady()` before picking a range or variant.
- Missed-day chart tests (SCRUM-86) use `helpers/price-run.ts`. Recorded run dates are shared by every variant of a source and tests run in parallel, so each test records them under its own source name, never `tcgcsv`, and deletes them afterwards.
- Card page tests (SCRUM-24) reuse `helpers/browse-seed.ts`: `variants` on a seeded card sets its finishes and `seed.ids[name]` gives the card id for `CardPage.open` (`pages/card.page.ts`).
- Portfolio tests (SCRUM-30) use `fixtures/portfolio.ts` (a new signed-in account per test, `pages/portfolio.page.ts`) and `helpers/portfolio-seed.ts` (portfolios and holdings). A held variant cannot be deleted, so set up seeded cards before the account, which removes them after it.
- The sample spec (sign-up validation) stores nothing, because validation fails before the sign-in library is called.
- `e2e-web` is not a required check until it is stable.
- Out of scope for now: email-link sign-up test, sign-in session setup, mobile tests (`e2e/mobile`, a different tool).
