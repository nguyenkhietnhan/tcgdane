# SCRUM-13: F-01 Repo, CI/CD, hosting

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-13
- **Story ID:** F-01
- **Analyzed:** 2026-12-08
- **Verdict:** Ready to start

## 1. What the ticket asks for

Set up the delivery pipeline before any feature work:

- A change pushed to `main` goes live automatically.
- Each pull request gets its own preview address.
- Automatic checks (lint, type check, tests) run on the code.
- Passwords and keys are kept out of the code.
- All of it on free plans (SCRUM-13, PRD D12).

3 points, Sprint 0, priority High, label Must, epic SCRUM-5 (Foundation and DevOps). No comments, no assignee.

## 2. User story analysis

**Type: technical setup task**, not a user story. It is worded "As the owner, I want...", but it has no user-facing outcome. The user story format and INVEST check are skipped.

**What it is for:** every later story relies on it. The Definition of Done requires "CI green, deployed to preview" (plan section 0).

**What already exists** (checked 2026-12-08):

- A private GitHub repository, `nguyenkhietnhan/tcgdane`, with default branch `main`.
- Only planning documents and tool config. No app code, `package.json`, CI workflow or hosting config.
- `.gitignore` lists only `.claude/settings.local.json`.
- Node 24.22.1, npm 12.2.3 and a signed-in `gh` CLI on this machine.

So the "repo" part is done. The app scaffold, CI and hosting are not.

**Main flow**

1. Add an empty Next.js app to the existing repository.
2. Add lint, type check and test commands, and a CI workflow that runs them.
3. Connect the repository to Vercel.
4. Open a pull request: CI runs and a preview URL appears.
5. Merge: production updates.

**Edge cases**

- CI fails but Vercel deploys anyway, because the two run independently.
- A `.env` file is committed before `.gitignore` covers it.
- The scaffold tool refuses a non-empty folder or overwrites `README.md`.
- The test command fails, or passes while running nothing, because there are no tests.
- Preview URLs may require a Vercel login, so others cannot open them (general knowledge, not verified).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Push to main deploys to production | Clear | Test: merge a visible change and see it on the production URL. |
| 2 | On free tiers | Clear | Test: every service used is on a free plan (D12). See risk on Vercel's plan terms. |
| 3 | Pull requests get preview URLs | Clear | Test: open a pull request and load its URL. |
| 4 | CI runs lint, type check and tests | Ambiguous | Does not say when it runs, or what "tests" means with no features. Proposal: "On every pull request and push to `main`, CI runs lint, type check and tests, including at least one real test, and fails if any of them fails." |
| 5 | Secrets live in environment variables | Ambiguous | F-01 may have no real secrets yet. Proposal: "`.env*` files are ignored by git, `.env.example` lists the variable names, real values are set in Vercel and GitHub, and no secret is committed." |
| 6 | A failing check stops a bad change reaching production | Missing | Proposal: "Changes reach `main` through a pull request and are merged only when CI is green." See open question 1. |
| 7 | Build, lint and test commands are documented | Missing | `CLAUDE.md` says to add them when F-01 lands. `README.md` status should also change. |

Definition of Done: the Sentry condition cannot be checked until F-04 (SCRUM-16) adds Sentry. No analytics event applies (PRD 13).

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| Story dependencies | Jira links, plan section 6, CSV | None | Nothing blocks the start. |
| GitHub repository | Implied | Exists | None. |
| Vercel account linked to GitHub | Implied (plan section 0) | Unknown. Check by signing in to Vercel. | Blocks completion only. |
| Supabase project | Implied by the stack | Unknown | Neither. Needed for F-02. |
| Domain name | PRD "Still open" 2 | Open | Neither. The default Vercel address meets the criteria. |
| SCRUM-14 F-02 Database schema v1 | Jira link, plan | To Do | Blocked by this ticket. |
| SCRUM-16 F-04 App shell, nav, Sentry | Jira link, plan | To Do | Blocked by this ticket. |

Through F-02 and F-04, a delay here also holds up A-01 and C-01 in Sprint 1.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Sprint 0 end date | Dec 7 to Dec 14, 00:00 Vietnam time | Dec 7-11 (plan section 0, README) | Week 1 (12.1) | Treat Dec 11 (Friday) as the target. The Jira end date covers the weekend, so change it only if it affects reports. |

Description, acceptance criteria, points, priority, status and dependencies agree across Jira, plan and CSV.

## 6. Technical approach and subtasks

Stack: Next.js on Vercel (`CLAUDE.md`, plan section 0). TypeScript, ESLint, Vitest and GitHub Actions below are **proposals**; the planning files do not name them.

| # | Subtask | Done when |
|---|---|---|
| 1 | Extend `.gitignore` (`node_modules`, `.next`, `.env*` except `.env.example`) | A test `.env` file does not show in `git status`. |
| 2 | Scaffold Next.js with TypeScript in a temporary folder, then copy it in, keeping `README.md` and `CLAUDE.md` | `npm run dev` and `npm run build` succeed. |
| 3 | Add `lint`, `typecheck` and `test` scripts, with Vitest and one smoke test | All three pass locally, and a deliberately broken test fails. |
| 4 | Add a GitHub Actions workflow for pull requests and pushes to `main` | A pull request shows the checks. |
| 5 | Import the repository into Vercel on the free plan | A merge updates production and a pull request gets a preview URL. |
| 6 | Add `.env.example` and note where real values go | The file is committed with names only. |
| 7 | Update `CLAUDE.md` and `README.md` | Commands and status are current. |

**Size:** 3 points (about 9 hours) looks right, possibly generous. No change proposed.

## 7. Risks and open questions

**Risks**

- **Vercel free plan terms.** The Hobby plan is limited to non-commercial use (general knowledge, not verified). The MVP has no billing (D6), but PRO or affiliate income later would likely need a paid plan.
- **Merge protection.** GitHub may not enforce required checks on a private repository on the free plan (general knowledge, not verified).
- **Schedule.** Sprint 0 is one week, and F-02 and F-04 wait for this ticket.

**Open questions** (none blocks the start)

1. Must a failing CI block production? Proposal: yes, by working through pull requests and merging only on green, as a personal rule if GitHub cannot enforce it.
2. Is there a Vercel account, and does the Hobby plan fit the intended use?
3. Is Vitest acceptable as the test runner? End-to-end tests are left to Q-01.

## 8. Verdict

**Ready to start.** There are no dependencies, the repository and local tooling exist, and the open points can be settled during the work.
