# SCRUM-47: Restructure the repository into apps/web and npm workspaces

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-47
- **Story ID:** No matching story (infrastructure work tracked only in Jira; not in the PRD, sprint plan or CSV)
- **Analyzed:** 2026-12-12
- **Verdict:** Ready to start

## 1. What the ticket asks for
Move the Next.js app (src, tests, config) into `apps/web/` with `git mv`, make the repo an npm workspace whose root scripts forward to the app, and keep CI, the ESLint hook, tests and docs working. App behaviour must not change. The detailed steps are in `planning/repo-restructure-plan.md` (sections 2 and 3).

## 2. User story analysis
- Type: **technical/setup task** worded as a story. It has no user-facing outcome, so the INVEST check is skipped. Its value is enabling a mobile app and e2e tests later without another reshuffle.
- Main flow: baseline checks, `git mv`, split `package.json`, fix path-dependent code (backlog-sync test, hook), update CI and docs, set Vercel Root Directory manually, verify, merge.
- Edge cases: `.env.local` stays at the root locally but Next.js reads it from `apps/web/` (gitignored, local only); `next-env.d.ts`, `.next`, `tsconfig.tsbuildinfo` are generated; `npm ci` with a root lockfile and workspaces; Next.js may warn about the workspace root.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | App, Vitest tests and config in `apps/web/` via `git mv`; listed folders stay at root | Clear | Check with `git log --follow`. |
| 2 | npm workspace; root commands keep their names | Clear | Commands listed in CLAUDE.md. |
| 3 | ESLint hook lints `apps/web` files; deliberate error is blocked | Clear | Needs a manual check with a deliberate error. |
| 4 | `backlog-sync.test.ts` and other tests find files at new paths | Clear | Only that test uses `__dirname`. |
| 5 | CI green; job names `checks` and `database` unchanged; database job works from root | Clear | |
| 6 | Vercel Root Directory is `apps/web`; preview builds; main deploys after merge | Ambiguous | Manual dashboard step, owner only. The preview cannot build until the setting is changed, which is project-wide. Treat as a manual task. |
| 7 | Docs describe the new layout; no doc refers to old paths; `apps/web/CLAUDE.md` holds app rules; root `AGENTS.md` short with pointer | Clear | `specs/*` is history; plan says do not edit (a "no doc refers" check should exclude it). |
| 8 | App behaviour does not change | Clear | Verified by lint, typecheck, test, build. |

## 4. Dependencies and blockers
| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-18 | Ticket notes | Merged (git log) | None |
| No other ticket branch in progress | Ticket notes | None seen locally (only main) | None |
| SCRUM-48 (Playwright) | Jira link | Backlog | Blocked by this ticket |
| Vercel dashboard access | Plan step 9 | Owner only | Blocks completion, not the start |

## 5. Conflicts between Jira, sprint plan and PRD
None found. The ticket is not in the plan or CSV, so no change is needed there (the plan section 5 says to check `tests/backlog-sync.test.ts` only when adding such tickets).

## 6. Technical approach and subtasks
1. Baseline: `npm ci`, lint, typecheck, test, build on clean `main`.
2. `git mv` the app files; split `AGENTS.md`.
3. Root `package.json` with workspaces and forwarding scripts, `supabase` devDependency; `apps/web/package.json` (`@tcgdane/web`); regenerate the lockfile without bumping versions.
4. Fix `backlog-sync.test.ts` path; verify `@/` alias; set `outputFileTracingRoot` if needed (read Next docs first).
5. Update `scripts/eslint-hook.mjs` to run from the owning app; test with a deliberate error.
6. CI: root scripts in `checks`; `database` unchanged.
7. Check `scripts/check-preview.sh`, `.gitignore`.
8. Docs: root and `apps/web/CLAUDE.md`, README, definition-of-done, `.specify` templates.
9. Manual: Vercel Root Directory.
Size: 3 points looks right (about 9 hours including verification).

## 7. Risks and open questions
1. Vercel: preview and `main` deploys fail until the setting changes; owner must do it just before merging. Not answerable by automation.
2. Local `.env.local` must be moved or copied to `apps/web/` by the developer; it is not committed.
3. Lockfile churn; keep versions unchanged.
4. Hook may silently stop linting; test deliberately.

## 8. Verdict
Ready to start. All dependencies are done and the plan holds concrete steps. The only open item is the manual Vercel setting, which blocks completion, not the start.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-12
- **Round:** 1

### Defects
- None. Sections 1-8 match the Jira ticket (8 criteria, no comments, SCRUM-48 blocked by it, SCRUM-18 merged), the restructure plan and the repository.

### Needs owner
1. Will you set the Vercel Root Directory to `apps/web` (and keep "Include source files outside of the Root Directory" on) yourself just before merging the pull request, and confirm the preview and `main` deploys? Proposal: yes. The implementation covers everything in the repository, the pull request description lists this step first, and the Vercel criterion is closed only after you have done it. Why you: it needs an action outside the repository (Vercel dashboard), it is not done yet, and acceptance criterion 6 cannot be finished without it.

### Auto-accepted
- Vitest alias and `backlog-sync.test.ts` path changes (`__dirname`-relative, only these two use it) → fix them as plan step 4 says; verify `@/` alias.
- ESLint hook: run from the nearest `eslint.config.mjs` above the edited file, test with a deliberate error → as plan step 5.
- `outputFileTracingRoot` → set only if Next.js warns, after reading `node_modules/next/dist/docs/`.
- `.env.local` at the root → the developer copies it to `apps/web/` locally; it stays uncommitted.
- "No doc refers to old paths" check → excludes `specs/*` (history, per plan step 8).
- Not adding SCRUM-47 to the sprint plan or CSV → tracked only in Jira, per plan section 5.
- Lockfile → regenerate without bumping versions.

### Notes
- Other local `tickets/*` branches are earlier merged tickets; no feature work is in flight, so the "no other ticket branch" note is met.
- Ticket status in Jira is still To Do while the report mentions nothing about it; no effect.

### Owner answers
(Left for the owner. Keep whatever is written here.)
