# SCRUM-20: A-03 Guest browsing with sign-in prompt

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-20
- **Story ID:** A-03
- **Analyzed:** 2026-12-14
- **Verdict:** Not ready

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
| SCRUM-22 C-02 Text search | Jira link, plan, CSV | Backlog | **Blocks the start.** Search must exist to be visible signed out. |
| SCRUM-19 A-02 Sign-in | Jira link, plan, CSV | Done | Fine. Sign-in, proxy and session exist. |
| SCRUM-21 C-01 Catalog import | Implied by C-02 | Done | Fine. |
| C-03 Sets browsing, C-04 Item detail | Implied | Backlog (not linked) | Needed for "return to the item" and "catalog visible". Not linked in Jira. |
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

Proposal, after C-02 (and ideally C-03 and C-04) are Done:

1. A helper that validates a return path (internal, starts with a single `/`) with unit tests.
2. A sign-in prompt component (`SignInPrompt`) and a `RequireAccount` wrapper or server-side check for account actions.
3. Carry the return path through `/sign-in` and `/sign-up`, including the `/auth/confirm` link.
4. Check that catalog, set and search pages need no session and that the database lets `anon` read the catalog.
5. Unit tests, and Playwright tests for signed-out browsing and the prompt.

Size: 2 points is realistic only for steps 1 to 3 and 5 on top of existing pages.

## 7. Risks and open questions

1. Should the ticket wait for C-02 (and C-03, C-04), or be cut down to a shared prompt and return-path mechanism that later tickets use? Owner decision on scope.
2. Is a modal or a page the prompt? (Proposal: a page-level prompt linking to `/sign-in?next=...`.)
3. Is the return target kept through sign-up and email verification?
4. Prices: is the criterion tested in Sprint 1 or deferred to P-04?
5. Open-redirect protection is not stated (proposal: internal paths only).

## 8. Verdict

**Not ready.** SCRUM-22 (C-02) is in Backlog and is a Jira blocker, and the app has no search, no item pages and no add or watch actions yet. Smallest actions to make it ready: finish C-02 (and ideally C-03 and C-04), or the owner agrees to a reduced scope (return-path and prompt mechanism only) and the acceptance criteria are rewritten to match.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None. The facts match Jira (SCRUM-22 Backlog, SCRUM-19 Done, no comments, sprint S1), the sprint plan and the CSV.

### Needs owner
1. A-03 is blocked by C-02 (SCRUM-22, Backlog), and there are no item pages, add or watch actions or price code to guard. Should A-03 keep its full scope and start only after C-02, C-03 and C-04 are Done (all in S1), with the "prices visible" part checked when P-04 lands? Proposal: yes, keep the criteria unchanged, start A-03 after C-02, C-03 and C-04 are Done, and do not build the shared prompt and return-path early. Why you: the verdict is Not ready, and postponing the price criterion and the order of work is a scope and priority decision.

### Auto-accepted
- Prompt form (modal or page) → a page-level prompt linking to `/sign-in?next=<path>`.
- Return target validation → accept only internal paths that start with a single `/` (not `//`), reject all others, with unit tests. This follows from the goal of a safe redirect.
- Return target through sign-up and email verification → carry it through `/sign-up` and the `/auth/confirm` link, using the same validation.

### Notes
- C-03 and C-04 are not linked as blockers in Jira. Adding the links would help but is not required for this gate.
- The user story has no "so that" clause. Not a defect.

### Owner answers
(Left for the owner. Keep whatever is written here.)
