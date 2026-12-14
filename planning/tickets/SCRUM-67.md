# SCRUM-67: [CI] Automatic build version tag when dev is merged into main

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-67
- **Story ID:** No matching story (unplanned CI/chore work; not in the sprint plan or CSV)
- **Analyzed:** 2026-12-15
- **Verdict:** Ready to start

## 1. What the ticket asks for

- Every merge into `main` gets a stable version tag (`v0.2.15`, ...) plus a GitHub Release; every merge into `dev` gets a pre-release tag (`v0.2.15-dev.1`, ...).
- A GitHub Actions workflow `release.yml` computes the next number from the highest stable tag, serialized by a `concurrency` group, with a manual `workflow_dispatch` `bump` input (patch, minor, major).
- The version is exposed to the app as `NEXT_PUBLIC_APP_VERSION`, shown in the footer and used as the Sentry `release`.
- The Vercel build looks up the tag for `VERCEL_GIT_COMMIT_SHA` (fallback: short SHA); the release job triggers a Vercel redeploy hook if the build ran before the tag existed.
- One-time manual backfill: 21 + 15 stable tags and 19 pre-release tags on named commits, pushed only after review.
- Document in `CLAUDE.md`; add variable names to `apps/web/.env.example`.

## 2. User story analysis

Type: **technical/CI task** (Jira type Task). Its value is traceable builds for smoke tests; it has no user-facing outcome apart from a version string in the footer. User story format and INVEST are skipped.

- Main flow: push to `dev` -> workflow tags `v<next>-dev.N` -> Vercel preview shows it. Push to `main` -> workflow tags `v<next>`, creates Release -> production shows it.
- Edge cases: two quick merges (concurrency group); no stable tag exists yet (needs the backfill first); a build that starts before the tag exists (redeploy hook); manual bump on `dev` vs `main`; direct commits to `main` (get a tag too, since the trigger is any push); a minor bump on a ref with pre-release tags; Release creation failing after the tag was pushed (re-run must not reuse or skip a number); GitHub API rate limit or missing token in the Vercel build; footer when no version is known (local dev).

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | `git tag` lists v0.1.0-v0.1.20, v0.2.0-v0.2.14 and the 19 pre-release tags on the named commits | Clear | All 21+15+19 commits listed; spot-checked: they exist in the repo, 19 first-parent commits after `7f5970a` on `origin/dev`. Count of the first list is 21 as stated |
| 2 | Merge into `dev` creates `v<next>-dev.N`, N from 1 | Clear | |
| 3 | Merge `dev` -> `main` creates next stable tag (first `v0.2.15`) and a Release once per merge; dev counter restarts | Clear | |
| 4 | Manual run with `minor` creates the next minor tag | Ambiguous | "Next minor tag" from base 0.2.14 is `v0.3.0` (stable, on `main`); on `dev` the ticket says next dev builds are `v0.3.1-dev.1`. Proposal: on `main` minor gives `v0.3.0`; on `dev` it gives `v0.3.1-dev.1` |
| 5 | Production footer matches latest Release and commit; `dev` preview footer shows latest pre-release | Clear | Needs a deployed check; can only be fully verified after merge |
| 6 | Sentry events carry the version as release | Ambiguous | Verifiable only with a DSN; a unit test of the config is the practical check |
| 7 | Lint, type check, tests green | Clear | |
| 8 | Redeploy hook when the build lacked the tag | Missing | Not in the DoD; proposal: documented, and tested by a unit test of the build script's fallback |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| F-04 App shell and Sentry (Sentry init files exist; there is no footer yet) | Jira text, CSV | Done | None |
| Vercel deploy hooks (production and `dev` preview) stored as GitHub secrets | Ticket scope | Not created (owner action in Vercel dashboard) | Blocks only the redeploy-hook part, not the start |
| Pushing the backfill tags (and optional Releases) to the public repo | Ticket scope | Pending owner review | Needed for DoD item 1; owner action |
| Blocks | | | Nothing planned |

## 5. Conflicts between Jira, sprint plan and PRD

None found. The ticket is not in the plan or CSV; `backlog-sync.test.ts` only checks listed stories. Proposal: add it to neither unless the owner wants it tracked as a story.

## 6. Technical approach and subtasks

1. `.github/workflows/release.yml`: triggers push to `main`/`dev` and `workflow_dispatch` (bump input); `permissions: contents: write`; `concurrency` group; `fetch-depth: 0` and `fetch-tags`. Logic in a script (`scripts/next-version.mjs`) so it can be unit tested: input = tag list, ref, bump; output = tag to create.
2. Vitest tests for the version script: patch bump, dev counting, minor/major bump, pre-release never the base, restart after stable.
3. App: `next.config.ts` sets `NEXT_PUBLIC_APP_VERSION` from a build script that queries the GitHub API for the tag on `VERCEL_GIT_COMMIT_SHA`, falling back to the short SHA. Add a minimal footer component to the layout (none exists today) that displays it; set Sentry `release` in `instrumentation-client.ts`, `sentry.server.config.ts` and `sentry.edge.config.ts` from `NEXT_PUBLIC_APP_VERSION` (`next.config.ts` only has the source-map `release: { create }` option, no name). Tests for the lookup and the fallback (network mocked).
4. Release job: create Release on `main` only; call the Vercel deploy hook (secret URL, read from secrets, never logged) if the build had no tag.
5. Docs: `CLAUDE.md` section on versions; `.env.example` names (`NEXT_PUBLIC_APP_VERSION`, `GITHUB_TOKEN` for the lookup if needed, hook secret names).
6. Backfill: a script that prints the planned tags for review (dry run). **Pushing tags is owner-approved only**; the run prepares the list and leaves the push as a manual step.

Size: no story points set; roughly 8-10 focused hours (3 points is not enough). Not changing the estimate.

## 7. Risks and open questions

1. The backfill pushes ~55 tags to the public repo; the ticket says push only after review. Proposal: the run creates nothing remote; it lists the commands as a manual step.
2. Vercel deploy hook URLs are secrets and need dashboard access. Proposal: the workflow skips the redeploy step with a warning when the secret is absent.
3. A GitHub token may be needed in the Vercel build for the API lookup (public repo: unauthenticated lookup works but is rate limited). Proposal: optional token, fall back to the short SHA.
4. Tags pushed with `GITHUB_TOKEN` do not trigger other workflows (acceptable).
5. Branch protection on `main`/`dev` is not affected since nothing is committed.

## 8. Verdict

Ready to start. The only dependency (F-04) is Done; the secrets, hooks and backfill push are owner actions that do not block the code.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-15
- **Round:** 2

### Defects
None. The round 1 defect is fixed: section 4 now says there is no footer, and section 6 step 3 adds a minimal footer component and sets the Sentry release. Re-checked: no footer exists in `apps/web/src`.

### Needs owner
None

### Auto-accepted
- AC4, what "minor" means on each branch -> on `main`, minor gives `v0.3.0`; on `dev`, minor gives `v0.3.1-dev.1`, as in the ticket's "after a minor bump" text.
- AC8 redeploy hook is not in the Definition of Done -> it is in scope; document it and unit test the build script's tag lookup and short-SHA fallback.
- Backfill of ~55 tags -> the run only prepares a dry-run list and the exact commands; the owner reviews and pushes (as the ticket says). It does not block the code.
- Vercel deploy hook secrets are absent -> the workflow skips the redeploy step with a warning; the owner adds the secrets later.
- GitHub token in the Vercel build for the tag lookup -> optional; unauthenticated lookup, falling back to the short SHA.
- Sentry release check -> unit test of the config value, since no DSN is available.
- Adding the ticket to the sprint plan or CSV -> no; it is unplanned CI work.
- Footer -> add a minimal footer component to the layout showing `NEXT_PUBLIC_APP_VERSION` (needed by the ticket's goal; not a scope change).

### Notes
- Sentry init files are `apps/web/src/instrumentation-client.ts`, `src/sentry.server.config.ts` and `src/sentry.edge.config.ts` (paths are under `src/`). All three call a shared `monitoringOptions()`, so the `release` value is best set there once. Implementation detail, not a defect.
- Jira checked: description and DoD match the report; counts 21 + 15 + 19 are right; no comments; F-04 is Done.
- Jira shows the ticket in Backlog while sprint S1 is active; no effect on the work.
- Only `ci.yml` exists in `.github/workflows`; `release.yml` is new.

### Owner answers
(Left for the owner. Keep whatever is written here.)
