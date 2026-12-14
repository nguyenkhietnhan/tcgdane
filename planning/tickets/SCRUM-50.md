# SCRUM-50: [Auth] Clear the return-to cookie when sign-up or sign-in has no return path

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-50
- **Story ID:** No matching story (follow-up found in the SCRUM-20 code review, PR #33; not in the plan or CSV)
- **Analyzed:** 2026-12-14
- **Verdict:** Ready to start

## 1. What the ticket asks for

The `return-to` cookie (httpOnly, one hour, internal path) is set at sign-up when the visitor came from a sign-in prompt. Only `/auth/confirm` clears it. If the visitor never verifies, the stale path can send them to the wrong page on a later verification in the same browser. The ticket asks to:

- delete the cookie in the sign-up action when no valid `next` is posted;
- delete it in the sign-in action after a successful sign-in;
- add Vitest tests for both.

## 2. User story analysis

This is a small technical improvement (cleanup of stale state), not a user story. Type: Improvement. The INVEST check does not apply. The value is that a collector lands on the right page after verifying.

- Main flow: sign up with `next`, do not verify, then sign up again without `next` (or sign in); the cookie is gone, so the next verification link lands on `/?verified=1`.
- Edge cases:
  - sign-up fails validation or Supabase returns an error (the cookie should stay untouched);
  - duplicate email (no identities, the existing error path);
  - sign-in fails (wrong password, unverified): the cookie must stay;
  - sign-up with an invalid `next` (treated like no `next`).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | Sign-up without a valid `next` removes an existing `return-to` cookie (unit test) | Clear | Settle where: only on the success path (next to the existing `set`). Proposal: success path only, so a failed attempt changes nothing. |
| 2 | A successful sign-in removes an existing `return-to` cookie (unit test) | Clear | Must run before `redirect()`, which throws. Failed sign-in keeps the cookie (proposal). |
| 3 | Sign-up with a valid `next` still sets the cookie; verification still redirects to it | Clear | Existing tests in `sign-up-actions.test.ts` and `confirm-route.test.ts` must stay green. |
| 4 | A verification link after a later sign-up without a path, or after a normal sign-in, lands on `/?verified=1` | Ambiguous | Follows from 1 and 2; covered by unit tests plus existing confirm-route behaviour. A browser test is optional. |

Missing: none that would change what gets built. A sign-in with a valid `next` also clears the cookie (proposal), since the user is signed in and the pending path is no longer needed.

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-20 (A-03 guest browsing, return path) | Jira link "relates to" | Done | None, code is on `dev` |
| A-02 sign-in actions | CSV dependency of A-03 | Built | None |

Blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD

None found. The ticket is not in the plan or CSV (unplanned follow-up), so `backlog-sync` is unaffected. It is in sprint S1 in Jira.

## 6. Technical approach and subtasks

1. `apps/web/src/app/sign-up/actions.ts`: in the success path, `else` branch of `if (next)`, delete `RETURN_COOKIE` if present. Test in `tests/sign-up-actions.test.ts`: existing cookie, no `next` (and invalid `next`), cookie deleted; with valid `next`, still set.
2. `apps/web/src/app/sign-in/actions.ts`: after a successful `signInWithPassword`, before `redirect`, delete `RETURN_COOKIE`. Test in `tests/sign-in-actions.test.ts`: success deletes; failure and unverified do not.
3. Run lint, typecheck, tests. The mocks for `next/headers` `cookies()` in the tests need a `delete` function.

Size: about 1-2 hours; fine for a Low-priority improvement.

## 7. Risks and open questions

1. Delete on every sign-in success, or only when `next` is absent? Proposal: always on success (simplest, matches the ticket).
2. Clear on sign-up error paths? Proposal: no, only on the success path.

Risk: `cookies().delete` in a server action inside `redirect` flow; set before redirect is fine.

## 8. Verdict

Ready to start. Small, no blockers, open questions have simple proposals.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-14
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Clear the cookie on sign-up only on the success path (next to the existing `set`; a failed attempt changes nothing) -> accepted.
- Clear the cookie on every successful sign-in, with or without `next`, before `redirect()` -> accepted.
- A failed or unverified sign-in keeps the cookie -> accepted.
- Criterion 4 is covered by the unit tests plus the existing `confirm-route` test; a browser test is optional -> accepted.

### Notes
- `tests/sign-in-actions.test.ts` does not mock `next/headers` `cookies()` yet, so the sign-in test needs a new mock with a `delete` function (the report says "needs a delete function", which is slightly understated).
- The ticket is not in the plan or CSV, so backlog-sync is unaffected. Jira shows status Backlog in sprint S1 and the SCRUM-20 link is Done.

### Owner answers
(Left for the owner. Keep whatever is written here.)
