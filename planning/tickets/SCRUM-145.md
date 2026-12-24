# SCRUM-145: H-01 Trial host: answer Q1-Q6 and run a dry run

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-145
- **Story ID:** H-01 (v4 backlog, `planning/tcgdane-v4-backlog.csv`). Not the H-01 "Portfolio CRUD" of the v1 sprint plan.
- **Analyzed:** 2026-12-24
- **Verdict:** Ready to start

## Changes since last analysis

2026-12-24, after the owner's answers (section 9): verdict Not ready -> Ready to start. All five questions are answered; the owner does the dashboard steps (manual), Claude writes the step list first. Prices of the Plus plan are still not recorded.

Earlier the same day: fixed the two defects of the auto review in section 6 (roles and passwords; which source builds `dev`). Also: constitution VII says no paid service is bought until N7 is Confirmed, and Plus is already bought while N7 is Proposed.

## 1. What the ticket asks for

- Finish the written answers to Q1-Q6 in `planning/vibehost-migration-plan.md`.
- Put the built app and the restored local database dump on the host (dry run).
- Get the owner's decisions: N6, N7, N11 (or a managed Postgres), the email sender, where the daily jobs run, and the Plus plan's price and renewal price.

## 2. User story analysis

This is a spike (it buys knowledge about the host), typed "Story". No user story or INVEST check. It has a question (Q1-Q6) and a deliverable (answers in the plan file, a running dry run). It has 3 points but no written time box.

Main steps: create a website from `dev` on the host, create or restore the database, enter the environment variables, read the build log and the website page, write down the answers, delete the test website if not kept.

Edge cases: the host builds from the repository root and cannot set `apps/web`; Node 24 cannot be chosen; the build needs more than 512 MB; SMTP ports are blocked; restoring needs the roles first, created fresh on the host (section 6).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Q1-Q6 answered in the plan file, each `[Observed]` or `[Unknown]` | Clear | Q1, Q2 answered; Q4, Q5 partial; Q3, Q6 `[Unknown]`. "Unknown" satisfies the wording, but the 2026-12-23 update says Q3, Q6 and Node 24 are still to be answered on the first deploy. The "trial only after Q-01" clause is void (ticket update). |
| 2 | The built app and the restored dump run on the trial (bought) host | Clear | Needs someone signed in to the host's dashboard. |
| 3 | Owner confirms N6, N7, N11 or chooses the fallback; email sender chosen | Clear | Only the owner can do this. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-144 (Q-01) | Jira link | Done | None |
| Host dashboard: create a website and database, enter secrets | Ticket, `CLAUDE.md` | Owner only | Blocks criteria 1 (Q3, Q6, Node) and 2 |
| Owner decisions (N6, N7, N11, sender, job location) | Ticket, PRD v3 | Answered 2026-12-24 (section 9) | None; plan prices still not recorded |
| SCRUM-146 (C-01) | Jira link | Backlog | Blocked by this ticket |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Plan bought | Vibe Host Plus | Migration plan section 1: Basic | N6: Basic (Proposed) | Plus (owner confirmed 2026-12-24); prices not recorded |
| When the dry run happens | On the bought plan, trial rule void | Local-first plan: 7-day trial after Q-01 | v4: host last | Follow the ticket update |

## 6. Technical approach and subtasks

1. Owner: create a test website that builds the `dev` branch (1 GB RAM) and a PostgreSQL 16 database. The plan file records a branch choice only for the "Git URL" source, so check that the chosen source builds `dev`, and use "Git URL" with branch `dev` if the GitHub source cannot (`main` holds the old Supabase app). Enter the environment variables in the host's settings.
   Database: **never load the local roles file** (`pg_dumpall --roles-only`): it carries the public development password of `tcgdane_app` and `tcgdane_jobs` and the local superuser's password, and the host database is reachable without TLS. Create the group roles from `db/migrations`, create the two logins and their grants with new random passwords, leave the host superuser unchanged, and keep the external connection off except while restoring. Restore the schema and the catalog, price and FX data only, without account, session or collector rows.
2. Owner: report (or show) the build log, the website page (Node, root directory, commands, cron or worker) and whether ports 465/587 open.
3. Fix whatever in the repository stops the build (for example the workspace root build or a Node setting). `apps/web` builds with `node scripts/build.ts` and starts with `next start`; the root `npm run build` forwards to it.
4. Mail through an SMTP provider (Resend): `apps/web/src/lib/auth-server/mail.ts` reads only `MAIL_HOST` and `MAIL_PORT`, sends without a user or password over plain SMTP and uses the fixed sender `no-reply@tcgdane.local`, so sign-up on the host cannot send. Add settings for the SMTP user, password and sender address; require TLS whenever a user is set (465 implicit, 587 STARTTLS); keep the local inbox working with none of them; update the tests and `.env.example`. Until a domain is verified in Resend, try sign-up with Resend's test sender to the owner's own account address; a verified domain is needed before C-01 ends.
5. Write the answers into the plan file, update the plan name and prices.
6. Owner decisions recorded in the plan file and PRD (N6, N7, N11 Confirmed).

About 3 points still, if the host builds the workspace as is (the mail settings are small); more if it cannot.

## 7. Risks and open questions

Answered by the owner on 2026-12-24 (section 9). Still open, to settle during the work:

1. The Plus price and renewal price (Q5) are not recorded; they stay `[Unknown]` until the owner copies them from the dashboard or invoice.
2. Q3, Q6 and Node 24 are known only after the owner's first deploy. Until then criterion 2, and Done, wait for the owner.
3. Resend needs a verified domain to send to people other than the account owner (SMTP prerequisite in Resend's docs); the domain is not chosen or connected yet (SCRUM-147 switches the domain).

## 8. Verdict

**Ready to start.** The repository work (step list, build fixes, recording answers) can begin. The dry run itself is a manual task of the owner; the ticket is not Done until it has run.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-24
- **Round:** 4

### Defects
None. The round 3 defect is fixed in section 6 step 4.

### Needs owner
None. All five questions are answered below.

### Auto-accepted
- What data goes to the trial host → the schema and the catalog, price and FX data only. Leave out the rows of `app_user`, `session`, `account`, `verification`, `profile` and every collector table (`pg_dump --exclude-table-data`); test sign-up there with a new account. Apply `db/migrations` first (`npm run db:migrate` with `DATABASE_ADMIN_URL`, which skips `db/local`), then restore these tables' data only.
- External connection while restoring → limit the allow-list to the owner's own IP address and switch the connection off straight after.
- Card images in the dry run → not copied; missing or broken images are accepted. R2 is set up in C-01.
- Size of the first build → 1 GB RAM.
- The host cannot build the npm workspace or lacks Node 24 → try a fix in the repository under this ticket; if it needs more than a small configuration change, report it before going on.
- Test website after the dry run → delete it unless it is kept for C-01.
- The app's mail code cannot sign in to an SMTP service → add it under this ticket (section 6 step 4); Q6 is tested with it.
- Sign-up test on the host before a domain is verified in Resend → use Resend's test sender and the owner's own Resend account address. A verified domain is needed before C-01 ends.

### Notes
- The Plus price and renewal price were not given. N7 is recorded as the Plus fee (amount not recorded) plus a free email tier, and Q5 stays partial until the owner copies the figures.
- The owner's dashboard steps, the Resend account and its API key are still to be done. The repository work can go on; criterion 2 and Done wait for them.
- Resend's free tier sends 100 emails a day, while the app's own limit is 200 an hour.
- `apps/web/CLAUDE.md` asks to check the `x-forwarded-for` handling of the sign-in limits once the host is chosen; the dry run can show it.
- The restore goes over a connection without TLS, so the host superuser's password crosses it in plain text; change that password afterwards if the dashboard allows.
- `planning/tcgdane-prd-v3.md` N6 and section 1 of the migration plan still describe Basic.
- SCRUM-129 is open, so the dump holds only the price history the developer database has.

### Owner answers
Given in chat on 2026-12-24.

1. Dashboard steps: yes, the owner does them.
2. "confirm Plus": the plan is Vibe Host Plus (N6, with N7 as that fee plus a free email tier, as proposed). No price or renewal price was given.
3. N11 confirmed: yes, database and sign-in on the host; Q1 passed.
4. Daily jobs: on the host if it has cron or a worker. If not, ask MatBao to enable TLS and use GitHub Actions. If neither works, a free-tier managed Postgres with TLS.
5. Email sender: a free SMTP tier, Resend first. (The owner noted its limits and domain requirement were not checked.) Checked 2026-12-24 on resend.com/pricing and resend.com/docs/send-with-smtp: free 3,000 a month, 100 a day, 3 domains; SMTP `smtp.resend.com`, ports 25, 465, 587, 2465, 2587, user `resend`, password an API key; a verified domain is a prerequisite.
