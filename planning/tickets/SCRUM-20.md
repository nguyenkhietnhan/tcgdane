# SCRUM-20: A-03 Guest browsing with sign-in prompt

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-20
- **Story ID:** A-03
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## Changes since last analysis

Previous analysis: 2026-12-14, verdict Not ready. Changed: SCRUM-22 (C-02 text search) is now Done and merged into `dev` (search route `/api/search`, search panel in the top bar, `search_cards` migration). Both Jira blockers (SCRUM-19, SCRUM-22) are Done. C-03, C-04, P-04, H-02 and H-09 are still Backlog and are not linked blockers. The previous owner question (wait for C-03 and C-04, or reduce scope) was not answered in section 9; the owner re-ran the ticket after C-02 finished. The analysis below treats that as a go-ahead on the scope in section 6, which is a proposal and is flagged in section 7.

## 1. What the ticket asks for

A visitor who is not signed in can look at the catalog, search and prices without an account. Any action that needs an account (add to portfolio, watch, open the portfolio) opens a sign-in prompt instead, and after signing in the user comes back to the item they were looking at.

Sources: Jira SCRUM-20, plan A-03, PRD US-1.1.

## 2. User story analysis

- **Who, what, why:** visitor; browse before signing up; to try the product first.
- **Format:** the ticket has "As a visitor, I want to browse before signing up" with no "so that". Partial.

| Criterion | Result | Reason |
|---|---|---|
| Independent | Fail | Needs search (C-02), which is not built, and has nothing to guard until item pages (C-04) and add/watch actions (H-02, H-09) exist. |
| Negotiable | Pass | The prompt form (modal or page) is not fixed. |
| Valuable | Pass | Guests can try the product (PRD US-1.1). |
| Estimable | Partial | 2 points fits a small guard and return-path feature. It does not fit if it has to build the catalog pages too. |
| Small | Pass | 2 points. |
| Testable | Partial | The first criterion bundles three things. The second names actions that do not exist yet. |

- **Main flow:** the visitor opens the app signed out and sees catalog, search and prices. They press Add, Watch or Portfolio. A sign-in prompt opens. They sign in (or sign up). They land back on the item.
- **Edge cases:** an open-redirect through the return address; sign-up (email verification) in the middle of the flow, so the return target must survive the verification email; the user already has a session; a return address that no longer exists; the proxy blocks `/sign-in` for signed-in users.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | Catalog is visible signed out | Ambiguous | No catalog pages exist yet (C-03, C-04). Today `/explore` and `/sets` are placeholders. Read as "no sign-in wall on these pages". |
| 1b | Search is visible signed out | Clear | Depends on C-02. Needs a test that a signed-out request returns results. |
| 1c | Prices are visible signed out | Ambiguous | No price code exists (P-01 to P-04, Sprint 2). Prices need public read access in the database (`public_read` list), which is unknown. |
| 2a | Add, watch and portfolio actions open a sign-in prompt | Ambiguous | Add (H-02) and watch (H-09) are not built (Sprints 3 and 4). Only the portfolio link exists. |
| 2b | Returns to the item afterward | Ambiguous | Which pages count as "the item" is unclear. Does it work through sign-up and email verification? Does it work after a failed password? |
| Missing | Return target is a safe internal path | Missing | Reject any external address. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-22 C-02 Text search | Jira link, plan, CSV | Done (merged to `dev`) | No longer blocks. Search exists and works signed out (C-02 scenario 4). |
| SCRUM-19 A-02 Sign-in | Jira link, plan, CSV | Done | Fine. Sign-in, proxy and session exist. |
| SCRUM-21 C-01 Catalog import | Implied by C-02 | Done | Fine. |
| C-03 Sets browsing, C-04 Item detail | Implied | Backlog (not linked) | Do not block the start. The prompt and return path are built generically, so C-03/C-04 and later tickets use them. |
| P-01 to P-04 (prices) | Implied | Backlog, Sprint 2 | "Prices visible" cannot be tested in Sprint 1. |
| H-01, H-02, H-09 | Implied | Backlog, Sprint 3 and 4 | Add and watch actions do not exist to guard. |

This ticket blocks nothing in Jira.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Scope | As described above | Same | US-1.1 same | Consistent. |
| Dependencies | Blocked by A-02 and C-02 | A-02, C-02 | n/a | Consistent. Add C-03 and C-04 as dependencies, since the return-to-item flow needs an item page. |
| Timing | Sprint S1, ends 2026-12-18 | S1, v0.2.0 | n/a | Add, watch and price actions arrive in later sprints, so the ticket can only be partly completed in S1. |

## 6. Technical approach and subtasks

Proposal (scope: build the mechanism and apply it to what exists today; later tickets reuse it):

1. A helper that validates a return path (internal, a single leading `/`, not `//`, no backslash) with unit tests.
2. A sign-in prompt page or component linking to `/sign-in?next=<path>`, and a server-side guard helper for account actions. Apply it to the existing portfolio entry (`/portfolio` and its nav link).
3. Carry the return path through `/sign-in`, `/sign-up` and the `/auth/confirm` link, using the same validation. Signed-in users on `/sign-in?next=` go to the path.
4. Check that `/`, `/explore`, `/sets` and search need no session, and that `anon` can read the catalog.
5. Unit tests, and Playwright tests for signed-out browsing, the prompt and the return.

Size: 2 points is realistic for this scope.

## 7. Risks and open questions

1. The full acceptance criterion (catalog pages, prices, add, watch) cannot be fully tested until C-03, C-04, P-04, H-02 and H-09 exist. Scope above covers what exists and provides the mechanism for the rest. Owner may disagree (see section 9).
2. Prices: no price code exists; "prices visible signed out" is verified only when P-04 lands.
3. Return path must survive email verification in sign-up.
4. Open-redirect protection (auto-accepted in section 9).

## 8. Verdict

**Ready to start.** Both Jira blockers (A-02, C-02) are Done. Items not yet built are covered by the generic mechanism and the notes in section 7.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 2

### Defects
- None. Jira (SCRUM-20 Backlog, S1, 2 points, no comments, blocked by SCRUM-19 Done and SCRUM-22 Done), the sprint plan and the CSV (A-02, C-02) match the report. Repo claims hold: `/explore`, `/sets`, `/portfolio`, `/sign-in`, `/sign-up`, `/auth/confirm` and `/api/search` exist, the proxy redirects signed-in users away from `/sign-in`, and `/auth/confirm` currently ignores any return address.

### Needs owner
None

### Auto-accepted
- Round 1 question (wait for C-03 and C-04, or reduce scope) is no longer an owner question. The blockers are Done, and the report proposes to build the generic mechanism and apply it to what exists. This drops no criterion and adds no feature. Add, watch and price guarding is left to the stories the plan gives them (H-02, H-09, P-04, C-04), which is not a scope change. → Start now with the section 6 scope. Criteria 1a, 1c and 2a for items that do not exist yet are checked by those later stories using this mechanism.
- Prompt form (modal or page) → a page-level prompt linking to `/sign-in?next=<path>`.
- Return target validation → accept only internal paths starting with a single `/` (not `//`, no backslash), reject all others, with unit tests.
- Return target through sign-up and email verification → carry it through `/sign-up` and the `/auth/confirm` link using the same validation. This replaces the current fixed redirect to `/?verified=1` only when a valid return path is present.
- Signed-in user opening `/sign-in?next=<valid path>` → redirect to that path instead of `/portfolio`.
- Guard applied now to the existing `/portfolio` entry and its nav link; `/`, `/explore`, `/sets` and search stay open to signed-out visitors, with unit and Playwright tests.

### Notes
- Stale text in sections 2 to 4 (Independent "Fail", "C-02 not built", 1b "Depends on C-02") predates C-02 being Done. It does not change what gets built.
- Section 3 row 1c says public read of prices is unknown. `price_point` and `price_check` are already in the `public_read` list in `access_coverage.test.sql`, so no database change is expected.
- C-03 and C-04 are not linked blockers in Jira. Linking them is optional.
- The user story has no "so that" clause. Not a defect.

### Owner answers
(Left for the owner. Keep whatever is written here.)
