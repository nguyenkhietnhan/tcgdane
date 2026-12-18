# SCRUM-87: [Portfolio] Check the holding count and delete the portfolio in one step

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-87
- **Story ID:** No matching story (follow-up of H-01, SCRUM-30)
- **Analyzed:** 2026-12-18
- **Verdict:** Ready to start

## 1. What the ticket asks for

Deleting a portfolio reads its holding count and then deletes it in a second request (`deletePortfolio` in `apps/web/src/app/portfolio/actions.ts`). A holding saved in between is removed by the cascade without the collector having agreed. The ticket asks for one database function that locks the portfolio, compares the count with the confirmed count and deletes (SCRUM-87).

## 2. User story analysis

Technical follow-up (Jira type Improvement) that closes a race in an existing behaviour. It adds no user-facing capability, so the story format and INVEST check are skipped.

- Purpose: keep SCRUM-30 SC-003 ("No portfolio with holdings is ever removed without a confirmation") true under concurrent writes.
- Main flow: delete → the database locks the portfolio, counts, deletes or answers "confirm, N holdings" → the page shows the existing confirmation with N.
- Edge cases: a holding inserted or moved in while the delete runs; a holding saved just before the lock (still uncommitted); portfolio already gone; default portfolio; unverified or signed-out caller; another collector's portfolio; a database where the new migration is not applied yet.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Not deleted when it holds more holdings than confirmed, including one added while the delete is running | Clear | Testable with two database sessions |
| 2 | The collector is asked again with the current count | Clear | Existing `confirm` result and dialog (SCRUM-30) |
| 3 | (Proposal) Every other delete behaviour of SCRUM-30 is unchanged: messages, default protection, isolation, verified-only | Missing | Regression guard; SCRUM-30 FR-006 to FR-010 |
| 4 | (Proposal) Delete keeps working on a database without the new function | Missing | The hosted database is migrated by hand; the app already tolerates this for SCRUM-30 and SCRUM-86 |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-30 H-01 Portfolio CRUD | Jira link (Relates) | Done, merged | None |
| SCRUM-31 H-02 Add holding | SCRUM-87 text, plan H-02 | Not done | Does not block; it is what makes the race reachable from the UI |
| Docker for local database tests | Repository | Available | None |
| Applying the migration to the hosted database | CLAUDE.md, repository practice | Owner action | Blocks neither start nor merge if criterion 4 holds |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Ticket in the backlog | Improvement in sprint S2, no points | Not listed | Not listed | Unplanned follow-up found by SCRUM-30; leave the plan and CSV unchanged |

## 6. Technical approach and subtasks

1. New migration: function `public.delete_portfolio(p_id uuid, p_confirmed integer)`, `security invoker` so row-level security still decides. It selects the portfolio `for update`, then counts holdings in a later statement, then deletes or returns the count. A holding insert or move takes a key-share lock on the portfolio row for its foreign key, which conflicts with `for update`: writers already in flight are waited for and counted, later ones wait and then fail because the portfolio is gone. Grant execute to `authenticated` only.
2. pgTAP tests for the outcomes and access rules, plus a two-session check of the concurrent case.
3. `deletePortfolio` calls the function; if the function does not exist yet, it keeps today's two-step path.
4. Vitest tests for the action; docs (`apps/web/CLAUDE.md`).

Size: about 1 point. No estimate on the ticket.

## 7. Risks and open questions

1. Migration not applied to the hosted database: the app would fail to delete. Settled by the fallback (criterion 4); applying it is a manual step for the owner.
2. The fallback keeps the narrow window until the migration is applied. Accepted: it is today's behaviour, and no UI creates holdings yet.
3. The direct table delete stays allowed by the API (needed by the fallback). A collector calling it directly deletes on purpose, so SC-003 is about the app's flow. Proposal: do not revoke it in this ticket.

## 8. Verdict

**Ready to start.** Both criteria are testable, the only dependency is done, and no question needs the owner before work starts.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-18
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- How is the check made atomic? → A new migration adds `public.delete_portfolio(p_id uuid, p_confirmed integer)`, `security invoker`, execute granted to `authenticated` only (revoked from `public` and `anon`). It locks the portfolio row `for update`, counts holdings in a later statement, then deletes, or returns the count when it is greater than `p_confirmed`.
- Do other delete behaviours change? → No. The messages, default-portfolio refusal, isolation and verified-only rule of SCRUM-30 stay as they are. An unverified caller gets the same "not saved" message as today, not "That portfolio no longer exists." (`for update` also applies the update policy, so the function sees no row for that caller).
- What happens on a database without the new function? → `deletePortfolio` falls back to today's count-then-delete path when the call returns `PGRST202`; any other error is reported as not saved. The narrow race stays on that database until the migration is applied.
- Is the direct table delete revoked? → No, not in this ticket. The fallback needs it, and SC-003 covers the app's delete flow.
- How is "added while the delete is running" tested? → pgTAP tests for the function's outcomes and access rules, a two-session check of the concurrent case (holding insert and holding move into the portfolio), and Vitest tests for the action, including the fallback.
- Is the ticket added to the sprint plan or CSV? → No. Both stay unchanged.

### Notes
- Applying the migration to the hosted database is a manual step for the owner after merge; the race is closed there only from then on.
- The count is of holding rows, not quantity. A quantity increase on an existing row (H-02 merge) during a confirmed delete is outside this ticket's criteria.
- The Jira ticket is in sprint S2 with status Backlog, no points and no comments.

### Owner answers
(Left for the owner. Keep whatever is written here.)
