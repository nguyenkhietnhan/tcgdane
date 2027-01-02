# SCRUM-131: T-01 Rewrite Supabase-mocking tests; tests for sign-in, ownership and money

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-131
- **Story ID:** T-01
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

Tests that are green on the new stack: no leftover tests that fake Supabase, and automated proof that sign-in works, that one collector cannot touch another's data, and that money is calculated correctly.

## 2. User story analysis

- Who: the owner. What: green tests on the new stack. Why: to change code safely.
- Format: follows the user story form, but it is a technical task with no user-facing outcome, so no INVEST check.
- Main work: take stock of the tests, then fill the gaps.
- Edge cases: no local database running (database tests must skip, not fail); tests that create accounts must never run against a hosted database.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Supabase-mocking Vitest files are rewritten or removed | Clear | Already met: a search of `apps/web/tests` finds no Supabase mock; only `db-migrate.test.ts` names Supabase, to compare the frozen migrations. SCRUM-124 to 128 did it. |
| 2a | Automated tests cover sign-in | Clear | Partly: rules, limits and actions are tested with fakes (`auth-*.test.ts`, `sign-*.test.*`). Nothing signs in against a real database. |
| 2b | A second user cannot read or write the first user's rows | Clear | Mostly: `db/tests/isolation.test.sql` and `tests/ownership.test.ts`. The Vitest one is skipped unless two variables are set by hand, and does not try to rename or delete the other's portfolio. |
| 2c | Money: 1,000 VND rounding, rate fallback, merge rule | Clear | Already met: `money.test.ts`, `fx/rate.test.ts`, `db/tests/add_holding.test.sql`. |
| 3 | `npm test` and the pgTAP tests pass locally | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-125 data access | Jira link | Done | None |
| SCRUM-126 sign-in | Jira link | Done | None |
| SCRUM-132 CI database job and Playwright | Jira link (blocked by this) | Backlog | Runs these tests in CI; not part of this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

Jira says "about 25" mocking files; none is left. No other conflict found.

## 6. Technical approach and subtasks

1. One command, `npm run test:accounts`, that runs the real-database tests against the local Docker database and Mailpit-free (the email is caught in the test). It refuses any database that is not on this machine.
2. A real-database sign-in test: sign up, refused before verifying, verify with the emailed token, sign in, wrong password, password reset ends old sessions.
3. Extend the ownership test: another collector cannot rename or delete the portfolio.
4. Document the command in `CLAUDE.md`. `npm test` keeps skipping these tests without a database.

The 5 points look high for what is left.

## 7. Risks and open questions

No open questions. Risk: the tests create and delete accounts, so the local-only check matters.

## 8. Verdict

Ready to start: both dependencies are done and every criterion is testable.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How are the real-database tests run? → `npm run test:accounts` runs them against the local Docker database and refuses, before writing anything, any database address that is not on this machine. `npm test` keeps skipping them when no database is set. The command is documented in `CLAUDE.md`.
- What data do these tests need? → They must pass on a freshly reset local database (`npm run db:reset`): each run creates the accounts, card and price it needs, or reuses existing ones, and removes what it created. Today `tests/ownership.test.ts` expects a row in `price_check` to exist already.
- How is sign-in tested? → Email and password against the real local database: sign up, refused before verifying, verify with the token from the email (the mail sender is captured in the test, so Mailpit is not needed), sign in, wrong password, password reset ends old sessions. Google stays covered by the existing tests with fakes, as no real Google credentials are needed.
- How much is added for ownership? → The ownership test also shows that a second collector cannot rename or delete the first collector's portfolio.
- Money calculations (criterion 2c) → the existing tests count; add tests only if a case of rounding, rate fallback or the merge rule turns out to be missing.

### Notes
- CI and the Playwright suite are SCRUM-132, although `tcgdane-local-first-plan.md` lists them under T-01 (8 points there, 5 in Jira and the v4 backlog). Earlier reports (SCRUM-124, SCRUM-125) say the browser suite is rewritten in SCRUM-131; check that SCRUM-132 covers that rewrite.
- `npm test` and the pgTAP tests were not run in this review.

### Owner answers
(Left for the owner. Keep whatever is written here.)
