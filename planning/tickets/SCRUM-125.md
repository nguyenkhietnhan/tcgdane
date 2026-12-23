# SCRUM-125: D-02b Data access layer: collections, holdings, dashboard and profile on a Postgres client

- **Jira:** https://nguyenkhietnhan.atlassian.net/browse/SCRUM-125
- **Story ID:** D-02b (local-first plan D-02, second half)
- **Analyzed:** 2026-12-23
- **Verdict:** Not ready

## 1. What the ticket asks for

Portfolios, holdings, the dashboard and the profile read and write the app's own PostgreSQL, each transaction running as the signed-in user, and Supabase disappears from `apps/web/src`. Money rules (D19) stay as they are.

## 2. User story analysis

- Who: a collector. What: collections and holdings work the same on the new data layer. Why: data and money rules unchanged.
- Format: follows "As a, I want, so that".

| Criterion | Result | Reason |
|---|---|---|
| Independent | Fail | The signed-in user still comes from Supabase sign-in (A-01, SCRUM-126) |
| Negotiable | Pass | How is open |
| Valuable | Pass | Ends the split between two databases left by SCRUM-124 |
| Estimable | Partial | 5 points assumes sign-in and jobs are not in it |
| Small | Pass | If limited to collector data |
| Testable | Fail | The "no Supabase import" criterion cannot pass today |

- Main flow: sign in, open portfolios, add, change and remove a holding, see the dashboard, change currency.
- Edge cases: another user's rows are never seen or changed; a missing price shows a dash; an unverified user cannot save.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | `withUser(userId, fn)` used by portfolio actions, holdings, dashboard and profile | Ambiguous | `userId` must be an `app_user` id. Today's signed-in users are Supabase users with no `app_user` row |
| 2 | No `@supabase` import remains in `apps/web/src` | Ambiguous | Cannot pass in this ticket: sign-in, sign-up, forgot and reset password, `auth/confirm`, `proxy.ts`, `TopBar.tsx` belong to A-01; `lib/catalog/writer.ts`, `lib/prices/store.ts`, `lib/fx/store.ts` belong to the jobs story J-01 |
| 3 | Money rules and dash unchanged; `npm test` passes | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-124 D-02a | Jira link | Done | None |
| SCRUM-126 A-01 Better Auth | Implied (code); plan puts it in phase 3 | Backlog, Sprint 2 | Blocks the start: no signed-in user exists in the new database. A-01 itself needs only D-01 (Done) |
| J-01 Jobs on the local database | Implied (code) | Unknown (not read) | Blocks criterion 2 |
| SCRUM-131, SCRUM-141 | Jira links | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Order of data layer and sign-in | D-02b in Sprint 1, A-01 in Sprint 2 | Local-first plan: D-02 (phase 2) before A-01 (phase 3), with "no Supabase import" as D-02's done-when | PRD v4 is a draft about order of work | Owner decides (question 1) |

## 6. Technical approach and subtasks

Once the order is settled: `withUser` in `src/lib/db/` (role `authenticated`, `app.user_id`); move `lib/portfolio/*`, the portfolio pages and actions, the add form, currency and profile; give `AddHolding` and the portfolio card links back (removed in SCRUM-124); ownership tests with a second user.

## 7. Risks and open questions

1. **Which order?**
   - (a, proposal) Do A-01 (SCRUM-126) first, then this ticket, and read criterion 2 as "except the job writers, which J-01 removes". No throwaway code.
   - (b) Do this ticket now with a temporary bridge that creates an `app_user` row from the Supabase sign-in, and narrow criterion 2. The bridge decides who owns which rows and is thrown away with A-01.
2. After A-01 and before this ticket, portfolio pages on `dev` cannot work (Better Auth users are unknown to Supabase). Accept for `dev` only? (Proposal: yes, `dev` is not deployed to production before cutover.)

## 8. Verdict

Not ready. Smallest step: the owner answers question 1.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
None

### Needs owner
1. SCRUM-125 cannot remove every Supabase import yet: sign-in is still Supabase (A-01, SCRUM-126) and so are the job writers (J-01, SCRUM-128), and a Supabase user has no `app_user` row. May the order change to SCRUM-126, then SCRUM-128, then SCRUM-125? Proposal: yes. SCRUM-125 moves after both (into Sprint 2), its criteria and 5 points stay as written, and no temporary sign-in bridge is built. Both earlier tickets need only D-01, which is Done. Why you: changes sprint and priority order (you earlier asked for 123, 124, 125).

### Auto-accepted
- Between SCRUM-126 and SCRUM-125, portfolio pages and adding a card do not work for a signed-in collector on `dev` → accepted for `dev` only; `dev` is not merged into `main` until the cutover.
- Which user id `withUser` takes → the `app_user` id from the server-verified Better Auth session, never a value sent by the browser.

### Notes
- J-01 is SCRUM-128: Backlog, Sprint 2, blocked only by SCRUM-123 (Done). Section 4 shows it as not read.
- The Jira link at the top has the wrong site; it is https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-125.
- If SCRUM-126 goes first, its check "guest adds a card, signs in, returns to that card" can only cover the return to the card; saving works after SCRUM-125.
- If you prefer to keep SCRUM-128 after this ticket, the alternative is to narrow criterion 2 to leave out `lib/catalog/writer.ts`, `lib/prices/store.ts` and `lib/fx/store.ts`.

### Owner answers
- 2026-12-23: Yes to question 1. Run SCRUM-126, then SCRUM-128, then SCRUM-125, with no QA testing.
