# SCRUM-159: [Home] Card query hits the database statement timeout on the full catalog

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-159
- **Story ID:** No matching story (bug found in SCRUM-146)
- **Analyzed:** 2026-12-26
- **Verdict:** Ready to start (nothing left to build: already fixed by SCRUM-162)

## 1. What the ticket asks for

On a database with the full catalog, opening the home page logs `canceling statement due to statement timeout` (57014) from the card section. It should load with no database error.

## 2. User story analysis

A bug, not a user story, so no story format or INVEST check. A visitor opens Home and sees "Recommended cards".

The comment of 2026-12-25 names the cause: the price query behind "Recommended cards" and `/explore?priced=1&sort=price-desc` looked up the newest price of about 32,000 variants in about 7.6 million price points on each request, past the 3 s visitor limit. SCRUM-162 (Done, PR #116) replaced that lookup with the `latest_price` table.

**Reproduction on 2026-12-26** (`dev` at 95c8244, production build, local database with 7,626,546 price points and 29,226 kept prices, database container restarted first):

| Request | Status | Time | Cards shown | Error box |
|---|---|---|---|---|
| `/` (first) | 200 | 1.32 s | 12 | no |
| `/` (second, third) | 200 | 0.11 to 0.14 s | 12 | no |
| `/explore?priced=1&sort=price-desc` | 200 | 0.17 s | 24 | no |
| `/explore?priced=1&sort=price-asc` | 200 | 0.16 s | 24 | no |
| `/explore` | 200 | 0.12 s | 24 | no |

The server log holds no `57014` and no `statement timeout`. The bug does not reproduce.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | The card section of Home loads with no database error on the full catalog | Clear | Met locally (table above) |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-162 latest price table | Jira link | Done, merged | Contains the fix |
| Host database migration `20261226000000_latest_price.sql` | SCRUM-162 comment | Unknown (owner step) | Needed on the host; tracked on SCRUM-162 |

## 5. Conflicts between Jira, sprint plan and PRD

None found.

## 6. Technical approach and subtasks

No code change. `apps/web/tests/explore.test.ts` (SCRUM-162) already checks that the priced query does not read the price history, and `db/tests/latest_price.test.sql` checks that the kept prices stay current. Record this result and close the ticket.

## 7. Risks and open questions

1. The host was not checked from here. SCRUM-162 asks the owner to run `npm run db:migrate` against the host, then check Home and `/explore?priced=1&sort=price-desc`.
2. The timings are from a developer machine, with the operating system's file cache possibly warm.

## 8. Verdict

Ready, with nothing to build. The expected result of the ticket is met on `dev` by SCRUM-162.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-26
- **Round:** 1

### Defects
- None that changes what gets built.

### Needs owner
1. May SCRUM-159 move to Done before the host is verified? The bug was also reproduced on the host (ticket comment of 2026-12-25: Home and priced Explore showed "Something went wrong"). The fix (SCRUM-162) is checked only locally; its host migration and check are still your step, and SCRUM-162 is already Done, so closing this ticket leaves no open ticket for the host. Proposal: merge this report into `dev`, do not move SCRUM-159 to Done yet (move it to In Testing), and carry on with the next ticket. You apply `20261226000000_latest_price.sql` to the host database (`planning/vibehost-deploy-steps.md`, steps 2 and 3), redeploy, and open Home and `/explore?priced=1&sort=price-desc` after a database restart or a quiet period; then move it to Done. Why you: it postpones the host check, and the work cannot be shown finished without an action only you can take.

### Auto-accepted
- Is any code change needed for this ticket? → No. `dev` reads the kept prices (`public.latest_price`, SCRUM-162); add no code, spec or test for SCRUM-159.

### Notes
- Sections 1 to 3 do not say that the comment reproduced the failure on the host, and criterion 1 is shown met locally only. Question 1 covers this.
- Host, checked 2026-12-26 with public read-only requests to the address in `planning/tickets/SCRUM-146.md`: `/` 200 in 0.8 s with 12 cards, `/explore?priced=1&sort=price-desc` 200 in 1.9 s and `price-asc` 200 in 0.9 s with 24 cards each, no "Something went wrong". This does not prove the fix: which code the host runs was not established, and the failure was intermittent (SCRUM-162 comment).
- Checked: the local database holds 7,626,546 price points and 29,226 kept prices, as the report says; the cited tests exist. The request timings in section 2 were not re-run.

### Owner answers
(Left for the owner. Keep whatever is written here.)

The host has been checked since, so question 1 no longer blocks (2026-12-30): on `https://test.tcgdane.com`, `/` and `/explore?priced=1&sort=price-desc` answered 200 with prices and no "Something went wrong" in 8 of 8 requests each (0.7 to 4.1 s from the browser, network included). Server logs were not read. SCRUM-159 moved to Done, with no code change.
