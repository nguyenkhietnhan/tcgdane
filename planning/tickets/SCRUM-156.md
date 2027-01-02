# SCRUM-156: [Host] Deploy automatically: dev to preview.tcgdane.com, main to app.tcgdane.com

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-156
- **Story ID:** No matching story
- **Analyzed:** 2027-01-02
- **Verdict:** Not ready

## 1. What the ticket asks for
A merge into `dev` updates a preview site, a merge into `main` updates the live site, both on Vibe Host, with separate databases and secrets, with migrations handled, and with a failed build leaving the old version up.

## 2. User story analysis
Setup task, not a user story; the story format and INVEST check are skipped.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
| - | --- | --- | --- |
| 1 | A merge into `dev` shows on `preview.tcgdane.com` by itself | Clear | needs a preview website, database, secrets and DNS record |
| 2 | A merge into `main` shows on `app.tcgdane.com` by itself | Clear | `main` still holds the old Supabase app |
| 3 | Separate databases and secrets | Clear | owner enters the secrets |
| 4 | New files in `db/migrations` reach the matching database | Clear | written steps: the host builds only `apps/web`, so it cannot see `db/` |
| 5 | A failed build leaves the previous version running | Ambiguous | host behaviour not observed |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
| --- | --- | --- | --- |
| SCRUM-146, SCRUM-147 | ticket | Done | none |
| `main` holds the Next.js app | CLAUDE.md | Not done; only the owner updates `main` | blocks criterion 2 |
| DNS record `preview.tcgdane.com` | ticket | Not added (unverified) | blocks criterion 1 |
| Preview website, database, secrets on the host | host | Not there (1 website, 1 database) | blocks criteria 1 and 3 |

## 5. Conflicts between Jira, sprint plan and PRD
| Topic | Jira says | Observed on the host, 2027-01-02 | Recommended |
| --- | --- | --- | --- |
| Source of the live site | `main` | the website behind `app.tcgdane.com` builds `dev` | Owner updates `main` first, then changes the source branch |

## 6. Technical approach and subtasks
Observed on app.vibehost.one (read only, nothing changed):
- Website page: "Tự động triển khai từ GitHub" is **off**. Turning it on gives a webhook address to paste into the GitHub repository; each commit on the website's branch (`dev`) then rebuilds it. The branch is set per website under the Git settings.
- Plan use: CPU 0.5 of 1 core, RAM 1.3 of 2 GB, 2 of 10 services. The website has 1 GB, the database about 256 MB, so a preview pair must fit in about 0.7 GB (for example 512 MB website and 128-256 MB database). Whether a build fits in 512 MB is unknown.

Order (owner actions):
1. Update `main` from `dev` (a push to `main` also releases and redeploys the Vercel fallback).
2. Create the preview website (branch `dev`) and its database, set its own secrets, add the `preview` DNS record.
3. Change the live website's branch to `main`.
4. Turn on auto deploy on both and add the two webhooks in GitHub.
5. Write the migration steps for both databases.

Warning: turning auto deploy on for the live website now would publish every merge into `dev` straight to `app.tcgdane.com`.

## 7. Risks and open questions
1. Will you update `main` from `dev` now, and may the live website's branch then change to `main`?
2. Is there room for a preview site in the plan (about 0.7 GB RAM left), or should the preview wait?
3. May auto deploy be turned on and the webhooks added to the repository?

## 8. Verdict
Not ready: every criterion needs an owner action first, and question 1 changes what production serves.
