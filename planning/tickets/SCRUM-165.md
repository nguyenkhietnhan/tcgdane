# SCRUM-165: [Mail] Run contact@tcgdane.com through Resend instead of forwarding to Gmail

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-165
- **Story ID:** No matching story
- **Analyzed:** 2026-12-26
- **Verdict:** Not ready

## Changes since last analysis
Previous: 2026-12-26, Not ready (same day). The auto review found that the DNS records to remove were not named exactly, so Resend's sending key could have been deleted; section 6 now lists them. Added the shared mail quota risk. The ticket is now in Sprint 5 (active).

## 1. What the ticket asks for
Mail to `contact@tcgdane.com` should be read and answered in Resend, with nothing forwarded to Gmail. It is a change to the Resend account and to the DNS in Cloudflare. No app code changes (ticket, Scope).

## 2. User story analysis
A setup task, not a user story: it has no in-app outcome, so the story format and INVEST check are skipped.

- **Purpose:** the address on the terms, privacy and takedown pages (SCRUM-154) works, on the project's own domain.
- **Main steps:** confirm Resend can do it on the free plan; turn on receiving for `tcgdane.com`; add the DNS records; turn off Cloudflare Email Routing and remove its records; test.
- **Edge cases:** mail lost while the MX records are swapped; the root SPF record left pointing at Cloudflare; Resend's sending records (`resend._domainkey`, `send`) removed by mistake, which would stop sign-up mail; other addresses at the domain (Resend receives every address at a receiving domain).

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | A message from outside to `contact@` can be read in Resend | Clear | Owner tests it in the Resend dashboard. |
| 2 | A reply from there arrives showing `contact@` as sender | Clear | Resend Inboxes documents a Reply button in the dashboard. |
| 3 | Nothing is forwarded to Gmail | Clear | Email Routing off, and no Inbox forwarding to Gmail. |
| 4 | A sign-up verification email from `noreply@` is still delivered | Clear | Owner tests on the site. |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| `tcgdane.com` DNS on Cloudflare | Ticket | Done. Public lookup on 2026-12-26 shows the Email Routing MX records | None |
| Resend can read and answer mail for free | Ticket, Dependencies | Documented in part, not confirmed on the account | Blocks any DNS change |
| Sign-in to the Resend and Cloudflare dashboards | Implied | Only the owner has it | Blocks the whole ticket |
| SCRUM-154 legal pages | Ticket | Merged into `dev` | None |

Resend's own pages, read on 2026-12-26:
- `[Observed]` Inboxes can read, send and reply in the dashboard (resend.com/docs/dashboard/inboxes/introduction).
- `[Observed]` The pricing page lists 3 inboxes in the Free column; inbound mail counts toward the transactional quota (3,000 a month, 100 a day); 30-day data retention on Free.
- `[Observed]` The create-inboxes guide says inboxes are "billed separately from the rest of your plan" and that the dashboard shows what applies to the account. Free use is therefore **unconfirmed** until the owner sees it there.
- `[Observed]` Resend receives only if its MX record has the lowest priority value; with existing mail records it recommends a subdomain.

## 5. Conflicts between Jira, sprint plan and PRD
| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|-------|-----------|-----------------|----------|-------------|
| Planned work | Task SCRUM-165 | No story | N7 (v3): free email tier, Resend first | Fits N7 if it stays free. Keep as unplanned work. |

## 6. Technical approach and subtasks
No code, no tests in the repository. All steps are owner actions in dashboards:
1. In Resend, open Inboxes and confirm that creating an inbox costs nothing on the account. Stop here if it does not.
2. In Cloudflare, turn off Email Routing for `contact@`.
3. In Cloudflare, remove **only** these records of Cloudflare's (public lookup, 2026-12-26):
   - root MX `route1.mx.cloudflare.net`, `route2.mx.cloudflare.net`, `route3.mx.cloudflare.net`
   - root TXT `v=spf1 include:_spf.mx.cloudflare.net ~all`
   - TXT `cf2024-1._domainkey`

   **Keep** Resend's `resend._domainkey` (its sending signature key), everything at `send`, and `_dmarc`.
4. In Resend, turn on receiving for `tcgdane.com`, add the MX record shown there, and create the `contact@` inbox without forwarding.
5. Send from an outside address, reply from the inbox, and sign up on the site to check `noreply@`.

Size: about an hour of the owner's time, plus DNS waiting.

## 7. Risks and open questions
1. Does the owner's Resend account show inboxes as free? (Owner only: money, and only they can sign in.)
2. Who makes the dashboard changes? They change production DNS and mail, so an automated run does not apply them.
3. 30-day retention on the free plan: settled by item 6.
4. Between removing Cloudflare's records and Resend verifying, mail to `contact@` can be lost or delayed. Acceptable before public launch (proposal).
5. Resend's free quota counts received mail too (3,000 a month, 100 a day), so spam to any address at the domain could use up what sign-up verification mail needs. Watch the usage after the change.
6. Takedown and privacy requests: save each one and its reply privately outside Resend, not by forwarding to Gmail (auto-accepted).

## 8. Verdict
**Not ready** for an automated run. The ticket's condition "If Resend can't do this for free, the owner chooses another mailbox provider before any DNS change" is not yet confirmed, and every step needs the owner's dashboards. To make it ready: the owner answers questions 1 and 2, then does the steps in section 6 (or says how they want them done).

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-26
- **Round:** 2

### Defects
- None

### Needs owner
1. Will you make the Resend and Cloudflare changes yourself, after checking in the Resend dashboard that creating the `contact@tcgdane.com` inbox costs nothing on your account? Proposal: yes. Follow section 6, removing only the Cloudflare records it names, and stop before any DNS change if the dashboard shows a charge (then choose another mailbox provider, as the ticket says). Why you: the work needs your dashboard sign-ins, is not done and cannot be finished without them; it also depends on whether it costs money and changes production DNS and mail.

### Auto-accepted
- Is 30-day retention on the free plan enough for takedown and privacy requests? → Save a copy of each such request and its reply in a private place outside Resend (not by forwarding to Gmail). No paid retention.
- Mail to `contact@` may be lost or delayed while the MX records are swapped → accepted before public launch.
- Received mail, including spam, counts toward the free sending quota that sign-up mail uses → accepted; check the usage in the Resend dashboard after the change. No paid plan.

### Notes
- The round 1 defect is fixed: section 6 names the records to remove and keep. A public DNS lookup on 2026-12-26 matches it (root MX `route1/2/3.mx.cloudflare.net`, root SPF for Cloudflare, `cf2024-1._domainkey`, `resend._domainkey`, `send`, `_dmarc`), so no DNS change has been made yet.
- Jira (2026-12-26): status Backlog, no comments, in Sprint 5.
- The privacy page names "our email sender", which covers Resend; no code change is needed for this ticket.
- `CLAUDE.md` and the constitution still call N7 "Proposed"; `planning/tcgdane-prd-v3.md` marks it Confirmed (2026-12-24).

### Owner answers
(Left for the owner. Keep whatever is written here.)

- 2026-12-26: the owner asked Claude to make the changes in Chrome and confirmed deleting Cloudflare Email Routing. Done: receiving enabled in Resend, Email Routing disabled and its records removed, root MX `receive-apne1.forge.rmta.net` (priority 3) added, inbox `contact@tcgdane.com` created. Resend is on the free plan with no card and showed no charge. Public DNS (1.1.1.1 and 8.8.8.8) shows the new MX; Resend shows the domain verified for sending and receiving. The `rsend` CNAME is also Resend's and was kept. Not yet tested: a message in, a reply out, and a sign-up verification email.
- 2026-12-26: the owner reported that all three tests pass: a message from outside reached the inbox, the reply arrived from `contact@tcgdane.com`, and the sign-up verification email from `noreply@` was delivered. The ticket's definition of done is met.
