# SCRUM-143: UI-10 Analytics events through one wrapper

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-143
- **Story ID:** UI-10 (local-first plan, phase 6)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

Page views and the actions search, add and sign-up go through one wrapper. No vendor yet, no personal data.

## 2. User story analysis

- Who: the owner. What: measure use. Why: see how the product is used. Format: as a story.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | No dependency. |
| Negotiable | Pass | Wrapper shape open. |
| Valuable | Pass | To the owner. |
| Estimable | Pass | 2 points. |
| Small | Pass | One module and calls. |
| Testable | Pass | Calls can be checked. |

- Main flow: a visitor browses, searches, adds, signs up. Edge cases: no vendor, a blocked vendor, ids in paths.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Page views and search, add, sign-up go through one wrapper; vendor chosen at deploy | Clear | |
| 2 | No personal data | Clear | Proposal: no query strings, no collection ids, no action data. |

## 4. Dependencies and blockers

None.

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

Proposal: `track()` hands events to a function the vendor's snippet provides; without one nothing is sent.

## 7. Risks and open questions

1. (Settle at deploy) The vendor. A Google sign-up is not counted as sign-up, since it cannot be told from a sign-in.

## 8. Verdict

Ready to start.
