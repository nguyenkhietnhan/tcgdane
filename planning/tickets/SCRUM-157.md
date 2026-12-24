# SCRUM-157: [Sign up] "Send the email again" does not deliver a new verification email

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-157
- **Story ID:** No matching story
- **Analyzed:** 2026-12-25
- **Verdict:** Ready to start

## Changes since last analysis
Previous: 2026-12-25, Ready to start. No change to the ticket. After the auto review (FIX): the cause is no longer stated as likely; delivery on the host is a live explanation; the fix now keeps the 500 ms floor; question 1 decides whether the ticket is resolved.

## 1. What the ticket asks for
On the hosted app, on `/sign-up?error=link`, "Send the email again" says "A new email is on its way." but nothing arrives. A new email should arrive at the address shown. (The address in the ticket is the reporter's; it is not repeated here because the repository is public.)

## 2. User story analysis
This is a bug (Jira type Bug), so the story format and INVEST are skipped.

- **Purpose:** a collector who has no usable verification link can still get in.
- **Main flow:** enter or keep the address, press send, open the email.
- **Edge cases:** unverified account (verification mail), already verified account, unknown address, send failure, send pressed too soon.

**Cause: not established `[Inferred]`** (from the code; the host's database and mail log were not read).

- **A real defect in the code:** `resendVerification` (`apps/web/src/app/sign-up/actions.ts`) calls the sign-in library, which answers success and sends **nothing** when the address has no account or is already verified (`better-auth` 1.7.31, `api/routes/email-verification.mjs`). The page still says a new email is on its way.
- **It explains the report only in two cases:** (a) the account was verified before the button was pressed (a link was opened in between, or earlier); (b) "Check your email" came from "Send a new link" on `/sign-up?error=link`, which shows that screen for any address, verified or unknown. Sign-up itself shows it only for an account it has just created (`emailInUse` refuses an existing address), so following the ticket's steps with a new account, the resend goes to an unverified account and does call `sendMail`.
- **Otherwise the cause is delivery on the host**, which the code fix does not change: the mail service accepted the message and did not deliver it (spam folder, sender domain, `MAIL_*` settings). `specs/SCRUM-145-trial-host-dry-run/spec.md` says that without a verified sender domain only the account owner's address can receive; `tasks.md` there still has the mail account task (T009) unticked, so which mail service the host uses is not confirmed. A refusal by the service would show "Something went wrong", not the success note.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
| --- | --- | --- | --- |
| 1 | A new email arrives at the address shown | Ambiguous | For an already verified account a verification link means nothing. Proposal: send an email saying the address is already verified, with the sign-in link |
| 2 | Unverified account still gets a verification link | Clear | Existing behaviour, must stay |
| 3 | Failed send is reported, not shown as success | Missing | Holds for the verification mail; must hold for the new mail too |
| 4 | Existing limits (1 a minute per address, 10 per client, 200 an hour) apply | Missing | Must hold for the new mail |
| 5 | Unknown address | Missing | Proposal: unchanged (no mail, same answer), like forgot-password |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
| --- | --- | --- | --- |
| SCRUM-145 SMTP sign-in mail | git `dev` | Merged | None |
| SCRUM-155 redirect to public address | git `dev` | Merged | Removes what probably started the sequence; needs a redeploy by the owner |
| Host's account state and delivery log | Host database, mail service dashboard | Owner only | Decides whether the code fix resolves the ticket |

## 5. Conflicts between Jira, sprint plan and PRD
| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
| --- | --- | --- | --- | --- |
| Story | Bug in Sprint 5, no points | Not listed | Nothing | Accept as an unplanned bug; no plan change |

## 6. Technical approach and subtasks
1. In `lib/auth-server/db.ts`, read whether an address has a verified account.
2. In `resendVerification`, for a verified account send an "already verified" email with the sign-in link through `sendMail`; otherwise call the library as now. The email has its own text, without the one-time-link footer. Same limits, same failure report and message. The page answers the same in every case, and the verified branch takes at least 500 ms, as the library's signed-out resend does, so timing does not tell the cases apart.
3. Vitest tests: verified, unverified, unknown, failed send, limits, minimum response time; a database test if the read needs one.

Size: about 1 point.

## 7. Risks and open questions
1. On the host, is the reporter's address verified, and does the mail log show the resend as accepted, refused or delivered? This decides whether the code fix resolves the ticket. Proposal: build the fix either way; if the account is unverified, handle delivery as a separate host task and do not call SCRUM-157 fixed until a message arrives.
2. The note on screen still says "A new email is on its way." for an unknown address; left as is, so the resend answer discloses nothing new.

## 8. Verdict
Ready to start: the silent no-send for a verified account is a real defect and its fix is small and testable. Whether it is the cause of this report is open (question 1).

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-25
- **Round:** 2

### Defects
None

### Needs owner
None

### Auto-accepted
- What arrives for an already verified account → an email saying the address is already verified, with a link to the sign-in page. It has its own text and must not reuse `sendMail`'s footer "The link works once, for one hour".
- Unverified account → unchanged: a new verification link.
- Unknown address → unchanged: no mail, same answer on screen (including the note "A new email is on its way.").
- Failed send of the new email → same report and same message as a failed verification email.
- Limits → the existing ones (1 a minute per address, 10 per client, 200 an hour) apply to the new email.
- Response time → the verified-account branch answers in no less than the library's 500 ms, with a test.
- Story and plan → unplanned bug; no change to the sprint plan or CSV.
- Must the host be checked before building? → No. Build, test (locally) and merge the verified-account fix without it.
- What may be claimed and when the ticket closes → the pull request, the Jira comment and the final report say that the cause of the report is not confirmed and that delivery on the host was not checked. After the merge, leave the ticket in In Testing, not Done, until a message is seen arriving on the redeployed host. If the account there is unverified and nothing arrives, delivery (mail settings, sender domain) is handled as separate host work, not in this code change.

### Notes
- Owner check after the merge (does not block building): redeploy, then see in `app_user` and the mail service's log whether the reporter's address is verified and whether the resend was accepted, refused or delivered.
- A known limit may explain it: until a sender domain is verified, only the mail account owner's address can receive (`planning/vibehost-dry-run-steps.md`, step 1); the migration plan already requires the domain before the cutover.
- SCRUM-155 reports following links from the host's sign-in emails, which suggests that mail has reached at least one address from the host. It does not show what happened to this resend.
- As with the library's unverified path, a real send can take longer than 500 ms, so a slow answer can hint that an address has an account. Sign-up already says whether an address is in use.
- The Jira description holds a real email address. Keep it out of specs, tests and pull request text, because the repository is public.

### Owner answers
(Left for the owner. Keep whatever is written here.)
