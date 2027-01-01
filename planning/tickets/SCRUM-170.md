# SCRUM-170: [Host] Switch app.tcgdane.com to Vibe Host and measure

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-170
- **Story ID:** No matching story (split from C-02, SCRUM-147, on 2027-01-01)
- **Analyzed:** 2027-01-01
- **Verdict:** Ready to start

## 1. What the ticket asks for

Serve `app.tcgdane.com` from Vibe Host through Cloudflare (steps 5 and 6 of `planning/vibehost-switch-steps.md`), check it works, measure speed from Vietnam and the 360px layout, and keep the Vercel app ready as the fallback. The work is in the host and Cloudflare dashboards; the repository gets the measurement record and a fix to the guide. The owner asked on 2027-01-01 for it to be done with Claude in Chrome.

## 2. User story analysis

- **Who / what / why:** the owner; the app served by the new host; collectors get it only once it is proven.
- **Format:** follows "As a ..., I want ..., so that ...".

| Criterion | Mark | Reason |
|---|---|---|
| Independent | Pass | SCRUM-147's part is Done. |
| Negotiable | Pass | Steps can change; outcomes are fixed. |
| Valuable | Pass | Moves collectors to the new app. |
| Estimable | Pass | Steps are written. |
| Small | Pass | One DNS record, two host settings, checks. |
| Testable | Pass | HTTP checks and timings. |

- **Main flow:** record the old DNS record; add the domain on the host; set `APP_URL` and `AUTH_URL`; redeploy; change the `app` record; wait for the certificate; turn the proxy on; run the step 4 checks; measure.
- **Edge cases:** the host has no certificate for the name yet (short HTTPS outage; Vercel sent HSTS, so browsers show an error rather than fall back to HTTP); a failed check (roll back); sign-up mail not arriving.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | `app.tcgdane.com` served by Vibe Host through Cloudflare, step 4 checks pass, including an email sign-up | Clear | The sign-up needs a password and a mailbox: the owner does that part. |
| 2 | Vercel and Supabase app kept as fallback, old DNS record written down | Clear | Record read 2027-01-01, also confirmed by DNS lookup today. |
| 3 | Catalog pages answer in under 1 second from Vietnam, recorded in `planning/acceptance/` | Clear | This computer reports `loc=VN` on Cloudflare. |
| 4 | 360px layout works on the real domain | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-147 (R2, Cloudflare trial, Sentry, analytics) | Jira | Done | None. `test.tcgdane.com` answers 200 through Cloudflare today. |
| SCRUM-168 (search and card history speed) | memory of 2027-01-01, `dev` log | Live on the host | None. |
| Owner signed in to Cloudflare and the host panel in Chrome | this ticket | Unknown until opened | Blocks completion. |
| SCRUM-153 (Google sign-in, uptime, job watch) | Jira link | Backlog | Blocked by this ticket. |
| SCRUM-156 (automatic deploys) | Jira link | Backlog | Neither. |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Which ticket closes after step 6 | Close SCRUM-170 | Guide says SCRUM-147; v4 backlog CSV keeps the domain switch in SCRUM-147 | n/a | Fix the guide in this ticket; leave the draft CSV. |

## 6. Technical approach and subtasks

1. Dashboards (Claude in Chrome): host domain and settings, redeploy, Cloudflare `app` record and header rule.
2. Checks of step 4 on `app.tcgdane.com`; the owner does the sign-up.
3. Measure `/`, `/sets`, a set page, a card page; check 360px.
4. Write `planning/acceptance/<date>-host-switch.md`; correct the guide.

## 7. Risks and open questions

1. Short outage while the host issues the certificate. Rollback: `CNAME app -> 289ea5820f5b1c9a.vercel-dns-017.com`, DNS only, TTL 300.
2. Accounts and collections of the old app are not moved (N10, already decided).

No open questions.

## 8. Verdict

**Ready to start.** The earlier dependency is done and the steps are written.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2027-01-01
- **Round:** 1

### Defects
- None

### Needs owner
None. The dashboard actions and the sign-up are covered under Owner answers.

### Auto-accepted
- The guide says to lower the TTL a day before the switch → do not wait; the `app` record already has TTL 300 (5 minutes). Write it down as the rollback and switch.
- Order of the Cloudflare change → point `app` at the host with DNS only, wait until the host has the certificate, then turn the proxy on. If a check fails, restore `CNAME app -> 289ea5820f5b1c9a.vercel-dns-017.com`, DNS only, TTL 300, and take `app.tcgdane.com` out of the header rule.
- The `x-origin-secret` header rule may already name `app.tcgdane.com` (guide step 4.3) → check the hostname filter and change only the filter if needed. Do not copy, screenshot or print the secret, here or in the host's variable list.
- `test.tcgdane.com` (guide step 5, last line) → remove it only after every check on `app.tcgdane.com` passes, the email sign-up included.
- How to time the pages → from this computer in Vietnam, time the full HTML response of `/`, `/sets`, one set page and one card page with `curl`, several requests each; record every number, the tool and the date in `planning/acceptance/<date>-host-switch.md`. Each must be under 1 second.
- How to check 360px → use a real 360px viewport on `https://app.tcgdane.com` for the same four pages (for example Playwright); a Chrome window may not shrink that far. No sideways scrolling and nothing cut off.
- The guide says to close SCRUM-147 after step 6 → correct it to SCRUM-170 in this ticket; leave the draft v4 backlog CSV.

### Notes
- Checked 2027-01-01: `app.tcgdane.com` is a CNAME to `289ea5820f5b1c9a.vercel-dns-017.com` and answers 200 from Vercel with HSTS; `test.tcgdane.com` answers 200 through Cloudflare; this computer reports `loc=VN`. The TTL and proxy setting of the record were not checked outside the Cloudflare dashboard.
- The email sign-up on `app.tcgdane.com` can only happen after the switch and is the owner's hand step. The ticket is not complete, and `test.tcgdane.com` is not removed, until the owner has done it.
- If the host panel or Cloudflare is not signed in in Chrome, the owner has to sign in; the run stops there.

### Owner answers
- 2027-01-01, in chat, relayed by the coordinating session: the owner started `/run-tickets-v2 SCRUM-170 no test for QA` and then said "Use Claude in Chrome to do it". This authorizes the assistant to do the ticket's dashboard actions in the owner's signed-in Chrome: host panel domain, settings and redeploy; the Cloudflare DNS record and header rule for `app.tcgdane.com`.
- Account sign-up with a password stays with the owner.
