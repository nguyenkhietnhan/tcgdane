# SCRUM-108: H-01 Trial host: answer Q1-Q6, run empty Next.js and Postgres, decide option A or B

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-108
- **Story ID:** H-01 (matches `planning/tcgdane-v3-sprint-plan.md` and `planning/tcgdane-v3-backlog.csv`)
- **Analyzed:** 2026-12-21
- **Verdict:** Ready to start

## 1. What the ticket asks for

Try MatBao Vibe Host on its 7-day free trial before any migration code is written:

- Answer six questions about the host (database permissions, outside access, cron, versions, price and limits, email) in `planning/vibehost-migration-plan.md`.
- Get an empty Next.js app and a Postgres database running there.
- Have the owner decide: option B (database and sign-in move to the host) or option A (keep Supabase, move only the web app).

It is the gate for EP-H (SCRUM-102) and, through D-01, for the rest of the move.

## 2. User story analysis

It is a **spike** (typed Story): it buys knowledge and has no user-facing outcome, so the user story format and INVEST check are skipped.

- **Question to answer:** present (Q1-Q6, then A or B).
- **Time box:** 3 points (about 3 hours in the v3 plan, where 1 point is about 1 hour), inside a 7-day trial. There is no date by which to decide. Proposal: decide by 2026-12-23, so D-01 and D-02 (21 points) keep some of Sprint 1.
- **Deliverable:** written answers, a running app and database, an owner decision.

**Main flow (proposal)**
1. Owner signs up for the trial (personal details and any payment step are the owner's).
2. Create a Postgres database, note its version, and run a short probe script for Q1.
3. Connect to it from a GitHub Actions run or another machine (Q2).
4. Deploy a minimal app from GitHub with Node 24 and Next.js 16.
5. Collect Q3, Q5 and Q6 from the panel and from MatBao support.
6. Write each answer with `[Observed]` or `[Inferred]` or `[Unknown]`; owner decides.

**Edge cases**
- A partial Q1 answer (roles allowed, `BYPASSRLS` not).
- Support does not answer before the sprint ends.
- The trial expires first: the account is suspended (terms section 15), so record evidence while it is open.
- No payment card requirement is stated either way.

**Already known from public pages** (read 2026-12-21: the [product page](https://www.matbao.net/hosting/vibe-hosting) and [terms](https://www.matbao.net/thong-tin/thoa-thuan-su-dung-dich-vu-vibe-host), through a fetch tool that truncated both; confirm on the trial)

| Q | What the pages say |
|---|---|
| Q1, Q2 | Not stated (roles, RLS, extensions, outside access) |
| Q3 | "Worker" counts as a service slot; how it runs or is scheduled is not stated |
| Q4 | Node.js and Next.js supported, database version selectable; no version numbers |
| Q5 | Basic 119,200 VND a month promo to 2026-12-31, excluding VAT, 3 months minimum; renewal price, bandwidth and connection limits not stated; no downgrades |
| Q6 | No email sending for apps stated; bulk email is forbidden |
| Other | **512 MB default storage per database**; **automatic backup is still being rolled out and the customer must back up for now**; deploy from GitHub or ZIP, no Docker or SSH stated |

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Q1-Q6 answered in writing in the migration plan | Ambiguous | "Answered" could mean support said so, or it was tested. Proposal: Q1, Q2 and Q4 must be tested on the trial; Q3, Q5 and Q6 may be a written vendor answer; "Unknown" is not an answer for Q1 or Q2. |
| 2a | An empty Next.js app runs on the trial host | Ambiguous | A bare `create-next-app` would not show that this repo can deploy. Proposal: Next 16.5.1 on Node 24, built from a GitHub repo, answering over HTTPS. |
| 2b | A Postgres database runs on the trial host | Clear | Proposal: the app reads one row from it, and the version is recorded. |
| 3 | Owner confirms N6, N7, N11 (option B) or chooses option A | Ambiguous | Option A also moves the web app to this host, so N6 (hosting) and N7 (budget) still need a yes or no under A. Proposal: record N6, N7 and N11 each, and update their State in PRD v3. A third outcome, "stay on Vercel", is not covered. |
| 4 | Pass rule for Q1 | Missing | Test: create the three roles; give `service_role` `BYPASSRLS` (or decide on policies instead); `SET ROLE` from the app's login; enable RLS with a policy; `security definer` functions; schema `extensions` with `unaccent`. |
| 5 | Email sending service chosen if Q6 is "no" | Missing | Plan risk 4 says to choose it during H-01; A-01 depends on it. |
| 6 | Database size and backup checked | Missing | Measure the current Supabase database size plus the planned price history against 512 MB, and ask how to raise it. Find out how to back up and restore (C-01 and PRD v3 section 5 assume host-scheduled backups). |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| None declared as blocking H-01 | Jira links, plan section 6, CSV | n/a | n/a |
| Trial account | Implied | Unknown whether created | Blocks the start; owner action, free |
| MatBao support replies (Q3, Q5, Q6, maybe Q1) | Implied | Unknown | May block completion |
| Plan, PRD v3 and sprint plan are drafts | Their headers | Not approved | Neither: the free trial buys nothing |
| Blocks D-01 (SCRUM-109) | Jira link, plan, CSV | To Do | D-01 then blocks D-02 (SCRUM-110), A-01 (SCRUM-111), J-01 (SCRUM-112) |

## 5. Conflicts between Jira, sprint plan and PRD

Jira, the v3 sprint plan and the v3 CSV agree on title, criteria, points (3), sprint, priority (Must, High) and dependencies.

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| What happens if Q2 is "no" | Not said | Sprint plan section 1 and migration plan section 4: fall back to option A. Migration plan phase 4 and J-01: run the jobs on the host (Q3) | N11 (Proposed): fall back to A | Owner decides. Proposal: fall back only if Q2 **and** Q3 both fail, then align all three files |
| Number of migrations | SCRUM-109: 17 | v3 plan and CSV D-01, migration plan phase 1: 17 | "17 migrations" (section 7) | The repo has **16** files in `supabase/migrations/`; correct the text |
| Extensions needed | Not said | Migration plan Q1 names `pg_trgm`, `pgcrypto` | Not said | The migrations create only `unaccent`; fix Q1's example |
| Backups | Not said | Migration plan section 4: host backs up on a schedule | Section 5: "Scheduled by the host" | Terms say this is not fully available yet; verify on the trial |

## 6. Technical approach and subtasks

Keep the trial app outside `apps/web/` (a small separate repo is simplest). Credentials go only in the host's and GitHub's secret settings.

1. Owner creates the trial and writes down its end date. *Check: date noted in the plan.*
2. Postgres plus a Q1 probe SQL script. *Check: each statement's result recorded.*
3. Q2: connect from a GitHub Actions run; note any IP allow-list (GitHub's runner addresses change). *Check: run log.*
4. Deploy the minimal app; record Node and Postgres versions, and whether a subfolder of an npm workspace can be the build root (the real app is `apps/web` with the lockfile at the root). *Check: public URL returns a database row.*
5. Q3, Q5, Q6, storage limit and backup: panel plus one message to support with all questions. *Check: replies quoted in the plan.*
6. Write answers, owner decision, and the fixes from section 5. *Check: plan section 2 has all six answers.*

The 3-point size looks right for the hands-on work. Waiting for support is extra elapsed time.

## 7. Risks and open questions

1. Can the database role setup the schema needs be created, including `BYPASSRLS` for `service_role`? Without superuser, Postgres below 16 cannot grant it; data jobs would then need their own policies.
2. If outside access is refused but the host can run scheduled jobs, is that still option B?
3. Is 512 MB per database enough, and can it be raised within Basic?
4. Who backs up the database while the host's automatic backup is not ready?
5. What is the renewal price? The promo ends 2026-12-31, ten days from now, with a 3-month minimum.
6. Which email service is used if the host has none, and does it fit the free or confirmed budget?
7. By what date must the A/B decision be made?

## 8. Verdict

**Ready to start.** Nothing unfinished blocks it, and its open questions are what the spike is there to answer. The first step needs the owner: creating the trial account. Settle question 2 and the criterion 3 wording before the decision is recorded.
