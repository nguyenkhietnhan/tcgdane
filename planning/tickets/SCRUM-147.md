# SCRUM-147: C-02 Images on R2, Cloudflare, Sentry and domain switch

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-147
- **Story ID:** C-02 in Jira (the local-first plan calls this work C-01 Cutover)
- **Analyzed:** 2026-12-26
- **Verdict:** Ready to start (code parts only, per the owner answers in section 9)

## Changes since last analysis

Previous: 2026-12-26, Not ready. The auto review (FIX) defects are fixed: the host address is known; the visitor address behind Cloudflare is added; the image copy no longer repeats the data load; `APP_URL`, `AUTH_URL` and `MAIL_FROM` are in the owner steps. New: the host's `/sets` already asks for images under `https://example.invalid/storage/...`, so the host database holds image keys and `STORAGE_URL` there is a placeholder.

Second fix: Cloudflare cannot proxy the host's own address, so the trial moves to a subdomain of `tcgdane.com`.

## 1. What the ticket asks for

Move the public site to the host: card images in Cloudflare R2, Cloudflare in front, Sentry and analytics on, speed and 360px checked, then the domain pointed at the new app, with the Vercel and Supabase app kept as the fallback.

## 2. User story analysis

- **Who, what, why:** the owner wants a safe switch so the old app stays the fallback until the new one is proven.
- **Type:** an operations (cutover) task typed as a Story. The user story format and INVEST check are skipped.
- **Main flow:** R2 bucket and image copy; test Cloudflare on a trial subdomain such as `test.tcgdane.com`; Sentry and analytics; measure; lower the DNS TTL; switch the domain; keep the rollback.
- **Edge cases:** redirect loop with the Cloudflare proxy; an image missing in R2 (placeholder); collectors of the old app find no account on the new one (N10, decided); mail records must survive the DNS change (SCRUM-165).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1a | Images copied to R2 and the storage setting switched | Clear | The R2 backend and `STORAGE_MODE=r2` exist (`apps/web/src/lib/storage/storage.ts`). Needs the bucket, keys and its public address (`STORAGE_URL`). The host's `/sets` shows `STORAGE_URL` is now a placeholder, so no image loads there. |
| 1b | Cloudflare in front of the domain | Clear | DNS is already on Cloudflare, with website records "DNS only". The proxy is an owner setting. |
| 1c | Sentry on, no personal data | Clear | Code exists (`src/lib/monitoring.ts`). Needs a DSN. Off Vercel every error is labelled `development` (`next.config.ts` reads `VERCEL_ENV`). |
| 1d | Analytics on, no personal data | Ambiguous | No vendor chosen. Page views only, or also search, add and sign-up (PRD v4 L14)? The code has a wrapper with nothing behind it (`src/lib/analytics/track.ts`). |
| 2a | Catalog pages under 1 second from Vietnam | Clear | Measured after deploy. |
| 2b | 360px layout on the real domain | Clear | Checked after the switch. |
| 3 | Domain switched last, fallback kept | Ambiguous | Which name moves: `app.tcgdane.com` (SCRUM-156 says it is the new app's), and does `tcgdane.com` keep redirecting to it? Today both are answered by Vercel. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-146 deploy to host | Jira link | Done | None. The daily "Host prices" runs are green. |
| R2 bucket and access keys | Ticket | Unknown (owner) | Blocks criterion 1a. |
| Sentry project and DSN | Ticket | Unknown (owner) | Blocks criterion 1c. |
| Analytics tool and its account | Ticket | Not chosen | Blocks criterion 1d, the only part that changes code in a large way. |
| Host temporary address | `planning/tickets/SCRUM-146.md` | `app-am52uy.n4.tinhgon.xyz`, answers 200 | Target of the trial subdomain. Cloudflare proxies only names in the owner's zone, not `n4.tinhgon.xyz`. |
| `APP_URL`, `AUTH_URL` on the real domain; `MAIL_FROM` on the verified domain | `vibehost-deploy-steps.md` step 1 keeps dry-run values | To be set by the owner | Without them sign-in links and mail fail after the switch. |
| SCRUM-161 sending domain | Jira | Backlog, but SCRUM-165 shows the domain is verified and sends mail | No effect expected; the host's `MAIL_FROM` is to be checked. |
| SCRUM-163 image takedown | D20 safeguard | Backlog | Should cover R2. Not a blocker of the start. |
| SCRUM-153, SCRUM-156 | Jira links | Backlog | Wait for this ticket. |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Cloudflare trial | On the temporary address | - | - | Not possible there. Use a subdomain of `tcgdane.com` added to the host website, proxy on. |
| Image copy | `copy:images` against the host database | - | - | Copy to R2 from the local database and check the host's keys; run it against the host database only if keys are missing. |
| Story ID | C-02 is the switch | Local-first plan: C-01 is Cutover, C-02 is Post-deploy | - | Keep the Jira wording; fix the plan's IDs later. |

## 6. Technical approach and subtasks

Code (small, proposals):

1. Analytics adapter for the chosen tool behind `window.tcgAnalytics`, set by an environment variable, with tests that nothing personal is sent.
2. An environment variable for the Sentry environment, so the host's errors are labelled `production`.
3. Visitor address behind Cloudflare: `clientAddress` (`src/lib/auth-server/limits.ts`) reads the last `x-forwarded-for` entry, likely a Cloudflare edge address, so visitors would share limits. Use `CF-Connecting-IP` only when an environment setting turns it on, with tests. A client reaching the host directly could forge it; per-email limits stay.
4. Owner steps for this switch in `planning/`: a trial subdomain (for example `test.tcgdane.com`) added to the host website and proxied: check SSL mode, redirects and which visitor-address headers arrive (with `APP_URL` and `AUTH_URL` set to it if sign-in is tried), `APP_URL` and `AUTH_URL` to the real domain, `MAIL_FROM` on the verified domain, a sign-up with another address, and the rollback (point DNS back to Vercel).

Owner actions (dashboards and accounts): R2 bucket, keys and public address; image copy; host settings and redeploy; Cloudflare proxy trial on the trial subdomain; Sentry and analytics accounts; measurement from Vietnam; DNS switch.

Image copy (proposal): copy to R2 from the local database, then check `product.image_key` and `card_set.logo_key` on the host. **Never repeat the data load** (step 3 of the deploy steps deletes every host account and overwrites prices and history). If keys are missing, run `copy:images` against the host database or update only those two columns.

The 3 points look reasonable for the work, apart from waiting on the owner.

## 7. Risks and open questions

1. Which analytics tool? Cloudflare Web Analytics (free, no cookie, page views only) does not record search, add or sign-up. Umami Cloud (free tier, no cookie, custom events) does. Both are proposals; current limits are not checked.
2. Are the R2 bucket, its keys and public address, and the Sentry DSN ready?
3. Which name is switched: `app.tcgdane.com` only, with `tcgdane.com` redirecting to it as today?
4. Should the run build only the code parts and leave the ticket open for the switch? Criteria 2 and 3 cannot be met by a merge into `dev`.
5. May the domain move while the privacy and terms [CHECK] items are open and SCRUM-163 is not built?

## 8. Verdict

**Not ready.** Most of the ticket is owner actions on accounts, host settings and DNS, and the analytics tool is undecided. To be ready: answer questions 1 and 4, and have the items of question 2 in place before the owner steps.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-26
- **Round:** 3

### Defects
None

### Needs owner
1. Which analytics tool, and will you create its account? Proposal: Umami Cloud free tier (no cookie; records page views and the search, add and sign-up events of PRD v4 L14; confirm current limits and terms at sign-up), and name it on the privacy page in place of "the analytics vendor". Cloudflare Web Analytics does not record custom events, so it would drop part of L14. Why you: external account, a third party receiving visitor data, approved legal wording.
2. Are the R2 bucket with its account ID, access keys and public address, and a Sentry project with its DSN, ready? Proposal: create them on free tiers (check whether R2 asks for a payment card), with `images.tcgdane.com` as the bucket's public address; put the values only in the host's settings and `apps/web/.env.local`, never in chat. Why you: owner action outside the repository, possible billing.
3. Should this run build only the repository parts (analytics adapter and the privacy page naming, Sentry environment label, visitor address behind Cloudflare, written steps for the trial, switch and rollback) and leave SCRUM-147 open until you have done the Cloudflare trial on `test.tcgdane.com`, the host settings, the DNS switch and the checks? Proposal: yes. Why you: it postpones criteria, and those steps need your dashboards.
4. `planning/legal/legal-text-draft.md` says the [CHECK] items are settled before public launch, and SCRUM-163 (quick image takedown) is needed before a public launch too. Does moving `app.tcgdane.com` to the new app count as that launch? Proposal: yes; build the code now and switch the domain only after both are done. Why you: legal risk.

### Auto-accepted
- Which name is switched? → `app.tcgdane.com` points at the new app; `tcgdane.com` keeps redirecting to it as today. The Vercel app stays deployed, and the rollback is pointing the DNS record back.
- Where is Cloudflare in front of the host tried first? → on `test.tcgdane.com`, added as a domain on the host website with the proxy on (not on the host's temporary address, which Cloudflare cannot proxy). Check SSL mode, redirects and the visitor-address headers there; set `APP_URL` and `AUTH_URL` to it if sign-in is tried.
- Sentry environment label on the host → an environment variable sets it, so the host's errors read `production`; the current `VERCEL_ENV` behaviour stays when it is unset.
- Analytics wiring → an adapter behind `window.tcgAnalytics`, turned on only by environment variables. The vendor's automatic tracking is off, or strips query strings and ids from addresses. Tests show that no search text, ids or other personal data is sent.
- Settings read by the browser → it is not recorded whether the host's build sees its environment variables, and `NEXT_PUBLIC_*` values are fixed at build time. Analytics settings are read at run time on the server and passed to the page. The written steps check that a browser error reaches Sentry; if it does not, the DSN and environment label are passed the same way.
- Visitor address behind Cloudflare → `CF-Connecting-IP` is used only when an environment setting turns it on; otherwise the last `x-forwarded-for` entry, as now.
- Image copy → copy to R2 from the local database, then check the keys on the host; never repeat the data load. `copy:images` looks in storage, not at the recorded keys, so it uploads every missing file.
- Story ID difference (C-01 or C-02) → keep the Jira wording; no plan file change in this ticket.

### Notes
- Checked on 2026-12-26: Jira matches the report's three criteria, SCRUM-146 is Done and SCRUM-147 has no comments. `app.tcgdane.com` is answered by Vercel, `tcgdane.com` redirects to it, and the host's `/sets` answers 200 with images under `https://example.invalid/storage/`.
- The host's `/sets` response also carries `sentry-public_key=public`, which suggests a placeholder `NEXT_PUBLIC_SENTRY_DSN` is set there. The written steps should say to replace it and `STORAGE_URL`.
- With the host still reachable directly, a client could forge `CF-Connecting-IP`; the written steps should say this and keep the per-email limits.
- The written steps should include adding `app.tcgdane.com` as a domain on the host website and waiting for its certificate before moving the DNS record.
- The `HOST_APP_URL` GitHub secret can keep the temporary address after the switch.
- R2 files are stored with a one-year cache time, so SCRUM-163 must cover caches as well as the R2 copies.
- Section 8 names only questions 1, 2 and 4 of section 7; questions 3 and 5 are handled above.
- SCRUM-161 is still Backlog although SCRUM-165 (Done) records the domain as verified; its status may only need updating after a sign-up mail to another address is checked.

### Owner answers

2026-12-26, from the owner in chat:

- Question 1: use **Umami Cloud**.
- Question 3: yes. This run builds **only the repository parts**; SCRUM-147 stays open (not Done) until the owner has done the Cloudflare trial, host settings, DNS switch and checks. Criteria that need them are out of this run.
- Questions 2 and 4 are not answered. Neither blocks the code; both are needed before the switch.

