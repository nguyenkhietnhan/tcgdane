# SCRUM-125: D-02b Data access layer: collections, holdings, dashboard and profile on a Postgres client

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-125
- **Story ID:** D-02b (local-first plan D-02, second half)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## Changes since last analysis
Previous analysis (2026-12-23): Not ready, waiting on the order question. The owner answered it; SCRUM-126 (sign-in) and SCRUM-128 (jobs) are now merged into `dev`, so both blockers are gone.

## 1. What the ticket asks for
Portfolios, holdings, the dashboard and the profile read and write the app's own PostgreSQL, each transaction running as the signed-in user, and Supabase disappears from `apps/web/src`. Money rules (D19) stay as they are.

## 2. User story analysis
- Who: a collector. What: collections and holdings work again on the new data layer. Why: data and money rules unchanged.
- Format: follows "As a, I want, so that". INVEST: passes (5 points, testable).
- Main flow: sign in, open portfolios, add, change and remove a holding, see the dashboard, change currency.
- Edge cases: another user's rows are never seen or changed; a missing price shows a dash; an unverified user cannot save.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | `withUser(userId, fn)` used by portfolio actions, holdings, dashboard and profile | Clear | `userId` is the `app_user` id of the server-verified session |
| 2 | No `@supabase` import remains in `apps/web/src` | Clear | Left: `lib/portfolio/*`, `lib/fx/rate-supabase.ts`, `lib/supabase/`, three action files |
| 3 | Money rules and dash unchanged; `npm test` passes | Clear | |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-124, 126, 128 | Jira / order decision | Done | None |
| Tables, policies, `add_holding`, `delete_portfolio`, sign-up trigger | `db/migrations` | Present | No migration needed |
| SCRUM-131, 141 | Jira links | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD
| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Sprint | Jira shows Sprint 2 | D-02b was planned in Sprint 1 | none | Matches the owner's order decision; nothing to do |

## 6. Technical approach and subtasks
1. `withUser` in `src/lib/db/`: transaction, role `authenticated`, `app.user_id` set locally, statement timeout.
2. `lib/portfolio/{list,holdings,add,change,dashboard-data}` in SQL with the same results; drop the fallbacks for databases without a function or table (`db/` has them all).
3. Actions and pages use the Better Auth session; bring back the dashboard, the lists, the add form and the card links that SCRUM-124 and SCRUM-126 set aside.
4. Currency: the profile wins over the cookie again; saving updates the profile when signed in.
5. Remove the Supabase client, its settings check and the two packages; tests with a second user for ownership.

5 points looks right.

## 7. Risks and open questions
1. A wrong `withUser` would show one collector another's data. Cover: transaction-local settings only, and a real-database check with two users.
2. `npm run e2e` still targets the Supabase app; it is rewritten in SCRUM-131.
3. No open question for the owner.

## 8. Verdict
Ready to start.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 2

### Defects
None

### Needs owner
None (the round 1 question on ticket order is answered below, and SCRUM-126 and SCRUM-128 are Done).

### Auto-accepted
- Which user id `withUser` takes → the `app_user` id from the server-verified Better Auth session, never a value sent by the browser.
- Fallbacks for a database without `add_holding`, `delete_portfolio`, `price_run` or `portfolio.is_default` → removed, because `db/migrations` has them all. No new migration.
- Vitest files that mock Supabase for code this ticket moves or removes (`tests/portfolio/`, `tests/fx/rate.test.ts`, `tests/supabase-env.test.ts`) → rewritten or removed in this ticket so that `npm test` passes, keeping every money-rule case. SCRUM-131 takes whatever it adds beyond that.
- How ownership is tested → a test calls `withUser` against the local database with two verified users and shows that the second can neither read nor change the first's rows. It is skipped when no database is set (CI has none for Vitest until SCRUM-131), so it must be run locally and the result reported before merge.
- Currency → as before SCRUM-126: a signed-in collector sees the profile's currency, a guest or a failed profile read uses the cookie, and saving sets the cookie and then the profile; a failed profile save is reported to Sentry without personal data.
- What is removed → the Supabase code in `apps/web/src` and the two packages in `apps/web/package.json`. `supabase/`, the root CLI and `e2e/web` stay (the fallback app, and SCRUM-131).

### Notes
- The owner's answer says "no QA testing". This does not remove criterion 3 or the automated ownership and money tests the constitution requires (V, VI).
- CI's `database` job runs the `supabase/` tests only; run `npm run db:test` locally if anything under `db/` changes.
- `npm run e2e` does not cover these pages until SCRUM-131.

### Owner answers
- 2026-12-23: Yes to question 1. Run SCRUM-126, then SCRUM-128, then SCRUM-125, with no QA testing.
