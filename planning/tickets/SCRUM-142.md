# SCRUM-142: UI-09 Style the sign-in, sign-up and reset pages

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-142
- **Story ID:** UI-09 (local-first plan, phase 6)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

The four account pages in the new look, usable at 360px, with the Google button only when configured.

## 2. User story analysis

- Who: a collector. What: sign-in screens that match the product. Why: trust. Format: as a story.

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | Blockers done. |
| Negotiable | Pass | Layout open without a mock. |
| Valuable | Pass | First contact when signing up. |
| Estimable | Pass | 2 points. |
| Small | Pass | Styles only. |
| Testable | Pass | Visible. |

- Main flow: open a page, fill it, submit. Edge cases: field errors, expired links, dark mode.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The four pages use the new tokens; mock or plain layout | Clear | No mock was provided, so plain. |
| 2 | Works at 360px; Google button only with a client id | Clear | The button already depends on it. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-126 sign-in | Jira link | Done | None |
| SCRUM-134 tokens | Jira link | Done | None |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

Proposal: restyle the one stylesheet these pages share, with the tokens. The account page shares it and follows.

## 7. Risks and open questions

None.

## 8. Verdict

Ready to start.
