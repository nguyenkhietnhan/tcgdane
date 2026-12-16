# SCRUM-57: [Auth] Guard the return-to cookie delete in sign-up and sign-in

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-57
- **Story ID:** No matching story (follow-up from the SCRUM-50 code review, PR #42; not in the plan or CSV)
- **Analyzed:** 2026-12-16
- **Verdict:** Ready to start

## 1. What the ticket asks for

Since SCRUM-50 the sign-up and sign-in actions touch the `return-to` cookie. If the cookie API threw, a successful sign-up or sign-in would be shown as an error. The ticket asks to isolate the cookie work in its own `try/catch`, report to Sentry without personal data, and keep the normal result. It also asks for Vitest tests for both.

Current code:

- `apps/web/src/app/sign-up/actions.ts`: `cookies()`, `set` and `delete` sit inside the outer `try` that wraps `signUp`; a throw returns the generic error although the account exists.
- `apps/web/src/app/sign-in/actions.ts`: `(await cookies()).delete(RETURN_COOKIE)` runs after the `try` with no guard; a throw is an unhandled error before `redirect`.

## 2. User story analysis

This is a small technical improvement (resilience), not a user story. Type: Improvement. The INVEST check does not apply. The value: a cookie problem never turns a successful sign-up or sign-in into an error for the collector.

- Main flow: the cookie store throws; sign-up still returns `{status: "check-email", email}`; sign-in still redirects to `next` or `/portfolio`; Sentry gets one event with no personal data.
- Edge cases:
  - `cookies()` itself throws versus `set`/`delete` throws (both must be covered by the new `try`);
  - sign-up with a valid `next` (set) and without (delete);
  - `redirect()` throws by design in sign-in, so it must stay outside the new `try/catch`;
  - the cookie store works: behaviour unchanged.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | Sign-up where the cookie store throws still returns check-email and reports to Sentry (unit test) | Clear | |
| 2 | Sign-in where the cookie store throws still redirects and reports to Sentry (unit test) | Clear | Test expects the `REDIRECT` throw from the mock. |
| 3 | No email, password or provider text is sent to Sentry | Clear | Assert on the captured arguments: no email or error message. Send only the error name, as the existing code does. |

Missing: none that would change what gets built.

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| SCRUM-50 (the cookie delete) | Jira link (Relates) | Done | None; the code to guard exists on `dev`. |

This ticket blocks nothing.

## 5. Conflicts between Jira, sprint plan and PRD

None found. The ticket is unplanned work, absent from the plan and CSV (no backlog-sync impact).

## 6. Technical approach and subtasks

1. Sign-up: move the `cookies()` / `set` / `delete` block into its own `try/catch` after the success checks. In the catch, call `Sentry.captureException(new Error("sign-up return cookie failed"), { extra: { name } })` and fall through to `return { status: "check-email", email }`.
2. Sign-in: wrap `(await cookies()).delete(...)` in `try/catch` with the same kind of report. Keep `redirect(...)` outside it.
3. Tests in `tests/sign-up-actions.test.ts` and `tests/sign-in-actions.test.ts`: make the mocked cookie store throw; assert the normal result, one Sentry call, and that the arguments contain no email, password or provider text.
4. Run lint, typecheck and tests.

Size: about 1 point; looks right.

## 7. Risks and open questions

1. Whether to share a small helper for the two guards. Proposal: no, two short blocks are simpler.

Risk: very low.

## 8. Verdict

Ready to start. The code is on `dev`, the blocker is Done, and the criteria are testable.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-16
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Share a helper for the two cookie guards? → No; use two short separate try/catch blocks, one in each action. Sentry gets only an error name, with no email, password or provider text.
- Sentry call in the guard → `Sentry.captureException(new Error("<action> return cookie failed"), { extra: { name } })`, where `name` is the error name only. In sign-in, `redirect(...)` stays outside the try/catch.

### Notes
- Checked against Jira (SCRUM-57, no comments; SCRUM-50 is Done) and the code on this branch. The three criteria match the ticket, and the descriptions of both actions are correct.
- The ticket is not in the plan or CSV, so backlog-sync is not affected.

### Owner answers
(Left for the owner. Keep whatever is written here.)
