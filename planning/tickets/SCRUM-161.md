# SCRUM-161: [Host] Verify a sending domain in Resend before the cutover

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-161
- **Story ID:** No matching story (task found in SCRUM-146)
- **Analyzed:** 2026-12-26
- **Verdict:** Not ready (only the owner can do this work)

## 1. What the ticket asks for

Verify the product domain in Resend and set `MAIL_FROM` to an address on it, so anyone receives verification and reset mails.

## 2. User story analysis

A setup task with no code, so no story format or INVEST check. Edge cases: DNS changes take time to show; the domain already has mail records that must be kept.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The domain shows as verified in Resend | Clear | Owner's accounts |
| 2 | A sign-up with another address receives its verification mail | Clear | Owner |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| Access to the domain's DNS | Ticket | Owner | Blocks the ticket |
| Resend account | `vibehost-dry-run-steps.md` | Owner | Blocks the ticket |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

Owner's steps, no code:

1. Resend > Domains > Add domain: the product domain or a subdomain of it.
2. At the domain's DNS, add exactly the records Resend shows. Keep existing mail records.
3. Wait until Resend shows **Verified**.
4. On the host, set the website's `MAIL_FROM` to `TCG Dane <no-reply@your-domain>` and redeploy.
5. Sign up with an address that is not the Resend account's, and open the verification link.

## 7. Risks and open questions

1. Which domain? None is recorded in `planning/`.

## 8. Verdict

Not ready for Claude: every step uses the owner's DNS, Resend and host settings. The automatic gate was not run for the same reason.

## Result (2026-12-30)

Both points of the definition of done are met, with no code change. Checked read-only in the Resend dashboard: `tcgdane.com` shows **Verified**, and "Verify your email" messages to addresses other than the account owner's show **Delivered** (addresses not recorded here). That the links were opened was not checked. SCRUM-161 moved to Done.
