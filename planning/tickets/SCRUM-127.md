# SCRUM-127: A-02 Account deletion on the new sign-in

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-127
- **Story ID:** A-02 (local-first plan and `tcgdane-v4-backlog.csv`; this is not the finished v1 story A-02)
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

A signed-in collector can delete their account. The account, its sign-in records and all its collection data are removed from the app's own database. Other collectors' data stays.

## 2. User story analysis

- Who: a collector. What: delete the account. Why: have their data removed.
- Format: follows "As a ..., I want ..., so that ...".

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | SCRUM-126 (sign-in) is Done. |
| Negotiable | Pass | The screen and the confirmation step are open. |
| Valuable | Pass | Required by constitution VI and L13. |
| Estimable | Pass | Schema already cascades. |
| Small | Pass | 2 points; no settings screen exists yet, so a small page is included. |
| Testable | Pass | Rows before and after can be counted. |

- Main flow: signed in → account menu → "Delete account" → page explains what is removed → tick the confirmation → delete → signed out, on the home page with a message.
- Edge cases: not signed in (no page content, no deletion); box not ticked; database error (nothing removed, message shown); a second tab or device still holding the session (its session row is gone, so it is signed out); unused password reset links of that account; the same email signs up again (a new, empty account).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Deleting an account removes the user and all their rows | Clear | Rows: `app_user`, `session`, `account`, `verification` (reset links hold the user id, no foreign key), `profile`, `portfolio`, `holding`, `watch`. |
| 2 | A pgTAP test proves another user's rows are untouched | Clear | `db/tests/deletion.test.sql` deletes as the superuser and checks collection tables only. It should delete as the role the app uses and also check sign-in rows. |
| M1 | A way to start the deletion | Missing | No settings or account page exists. Proposal: `/account` linked from the account menu (plan S-01: "from settings after confirmation"). |
| M2 | Confirmation | Missing | Plan S-01 asks for one. Proposal: a required tick box; Google accounts have no password to re-enter. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-126 A-01 Better Auth | Jira link, v4 CSV | Done | None |
| SCRUM-123 / SCRUM-125 (schema, collections) | repo | Merged into `dev` | None |

Jira lists nothing that this ticket blocks.

## 5. Conflicts between Jira, sprint plan and PRD

None found. Jira (2 points, Sprint 2, Must, blocked by SCRUM-126) matches `tcgdane-v4-backlog.csv`. PRD v4 L13 and constitution VI agree.

## 6. Technical approach and subtasks

1. Server function that deletes the signed-in user's `app_user` row and their `verification` rows through the `app_auth` role; the foreign keys cascade to the rest. No new migration is expected.
2. Server action: take the user id from the checked session only, require the confirmation, delete, clear the sign-in cookies, go to the home page.
3. `/account` page and a "Delete account" link in the account menu.
4. pgTAP: deletion as `app_auth`, the other collector's rows (collection and sign-in) untouched.
5. Vitest for the action and the form.

Size: 2 points looks right.

## 7. Risks and open questions

1. Deletion cannot be undone. The confirmation step is the guard. The old Vercel/Supabase app is not touched.
2. Data export (PRD privacy row) is not part of this ticket.

## 8. Verdict

**Ready to start.** The blocker is Done and both criteria are testable. M1 and M2 have obvious small answers.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Where does deletion start? → A new private `/account` page, reached by a "Delete account" link in the account menu. Signed out, it shows the usual sign-in prompt and deletes nothing.
- How is it confirmed? → The page says what will be removed and that it cannot be undone; a required tick box must be ticked, and the server action refuses without it. No password re-entry.
- What happens afterwards? → Sign-in cookies are cleared and the user lands on the home page with a message. The same email may sign up again as a new, empty account.
- Which rows go? → The signed-in user's `app_user`, `session`, `account`, `profile`, `portfolio`, `holding` and `watch` rows, plus `verification` rows whose `value` is the user id. All in one transaction, so a failure removes nothing. The user id comes only from the checked session.
- How is criterion 2 tested? → A pgTAP test deletes as `app_auth` and shows that a second user's collection and sign-in rows are untouched.
- Is data export included? → No, it is not part of this ticket.

### Notes
- `app_auth` cannot read the collection tables, so the pgTAP test has to `reset role` before checking the remaining rows.
- This ticket covers only the local-first app; the old Vercel/Supabase app and its data are not touched.

### Owner answers
(Left for the owner. Keep whatever is written here.)
