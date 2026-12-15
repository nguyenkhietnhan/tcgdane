# SCRUM-73: [Build] Clear the Vercel build warnings on dev (Node version, typeless package)

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-73
- **Story ID:** No matching story (unplanned technical chore; not in the sprint plan or CSV)
- **Analyzed:** 2026-12-16
- **Verdict:** Ready to start

## 1. What the ticket asks for

Remove noise from the Vercel build log of `dev`:

- Vercel Project Settings say Node 26.x while `engines` says 24.x, so a warning prints 3 times per build. Fix is a dashboard change (owner only).
- Node prints `MODULE_TYPELESS_PACKAGE_JSON` for `.ts` scripts, hidden today with `--disable-warning`. Make the module type explicit (`"type": "module"` in `apps/web/package.json`) and drop the flag.
- `npm warn Unknown env config "cache-dir"` (2 times): confirm it is injected by Vercel and document it as known and not fixable.

## 2. User story analysis

Type: **technical/build chore** (Task). No user-facing outcome, so no user story format and no INVEST table. Purpose: a clean build log, so real warnings are not hidden.

Main steps: add `"type": "module"`, check every config and script still loads, remove the flag everywhere, run all checks, owner changes the Vercel setting, verify a new dev build.

Edge cases:

- CommonJS-style code under `apps/web` (`__dirname` in `tests/backlog-sync.test.ts`, `tests/catalog/map.test.ts`, `vitest.config.ts`). Vitest usually injects `__dirname`, but `vitest.config.ts` itself is loaded as ESM once the type is module, where `__dirname` may be undefined. Must be checked.
- `next.config.ts`, `eslint.config.mjs` (already ESM), `sentry` config files, `postcss` config if any.
- The flag also appears in `import:catalog`, `time:search` (apps/web/package.json) and `.github/workflows/release.yml` line 63 (`next-version.ts`).
- Without the flag, a script run from a folder with no `type` still warns; the root `package.json` has no `type` either, but the scripts live under `apps/web`, so the nearest package.json is the one that matters.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|-----------|------|------|
| 1 | A new Vercel build of dev shows no Node version warning | Clear (needs owner) | Needs the dashboard change and a new dev build; cannot be verified before merge |
| 2 | Build script no longer needs the MODULE_TYPELESS flag | Clear | Remove it from `build`, `import:catalog`, `time:search` and release.yml |
| 3 | Lint, typecheck, tests and `npm run build` pass locally and in CI | Clear | |
| 4 | The `cache-dir` warning is documented (cause and decision) in the ticket | Ambiguous | "Confirm" is not defined: it cannot be seen from the repo. Proposal: grep the repo for the key (not set), state in a ticket comment that it comes from the Vercel build environment and is left alone; mark it unverified against Vercel unless the owner confirms |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|------|--------|----------------|--------|
| Vercel Project Settings access (Node.js Version 24.x) | Ticket | Owner only, manual | Blocks completion of criterion 1, not the start; code part is independent |
| New dev build after merge | Ticket | After merge into dev | Verification of criterion 1 happens after merge |
| Nothing blocked by this ticket | | | |

## 5. Conflicts between Jira, sprint plan and PRD

None found. (The ticket is in sprint S1 in Jira, but has no story in the plan or CSV; a technical chore, so no sync needed. `backlog-sync.test.ts` only checks the plan against the CSV.)

## 6. Technical approach and subtasks

1. Add `"type": "module"` to `apps/web/package.json`. Run `npm run lint`, `typecheck`, `test`, `build` and check what breaks (`__dirname` in vitest config and tests: replace with `import.meta.dirname` or `fileURLToPath(import.meta.url)` if needed).
2. Remove `--disable-warning=MODULE_TYPELESS_PACKAGE_JSON` from `apps/web/package.json` scripts and `.github/workflows/release.yml`; run `npm run import:catalog -- --help`-style check (usage exit) and `next-version.ts` locally to confirm no warning is printed.
3. Check `CLAUDE.md`/`apps/web/CLAUDE.md` for mentions of the flag (none found by grep) and note the change in the apps/web CLAUDE.md only if relevant.
4. `cache-dir`: grep repo for `cache-dir`, `.npmrc`, env settings; record the finding as a Jira comment (owner confirms in Vercel if wanted).
5. Manual (owner): set Vercel Node.js Version to 24.x; check the next dev build log.

Size: about 1-2 points; the type change is small but the ESM side effects need checking.

## 7. Risks and open questions

1. Setting `"type": "module"` could break Next/Sentry/Vitest config loading or `__dirname` usage: mitigated by running all checks.
2. Criterion 1 can only be verified after merge and the owner's dashboard change; the ticket should be treated as merged-with-manual-step.
3. `cache-dir` cause cannot be proven from the repo; the documentation will say "not set in the repo, injected by the Vercel build environment (assumed)".

## 8. Verdict

**Ready to start.** No unfinished dependency prevents the code work; the dashboard change and the log check are manual owner steps listed for the PR.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-16
- **Round:** 1

### Defects
None

### Needs owner
None

### Auto-accepted
- What "confirm" means for the `cache-dir` warning (criterion 4) → grep the repo for `cache-dir` and `.npmrc`, then add a Jira comment saying it is not set in the repo, is assumed to be injected by the Vercel build environment, and is left alone (marked unverified against Vercel). Wording of a ticket comment only, no cost, no data.
- Whether `__dirname` in `vitest.config.ts`, `tests/backlog-sync.test.ts` and `tests/catalog/map.test.ts` breaks under `"type": "module"` → run lint, typecheck, tests and build; if it breaks, replace with `import.meta.dirname` or `fileURLToPath(import.meta.url)`. Verified: these are the only three `__dirname` uses in `apps/web`; no `require(` or `module.exports`.

### Notes
- The Vercel Node.js Version change to 24.x is a dashboard step the owner already owns in the ticket (Dependencies). It does not block the repo work. Criterion 1 can only be checked on a dev build after merge, so list it in the PR as a manual step.
- Facts checked: Jira description and criteria match the report; no comments; no linked blockers. The flag is in exactly `apps/web/package.json` (`build`, `import:catalog`, `time:search`) and `.github/workflows/release.yml` line 63, as the report says. Config files are `eslint.config.mjs`, `next.config.ts`, `vitest.config.ts` only.
- The ticket is not in the sprint plan or CSV; no sync needed.

### Owner answers
(Left for the owner. Keep whatever is written here.)
