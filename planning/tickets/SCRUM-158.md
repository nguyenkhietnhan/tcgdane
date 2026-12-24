# SCRUM-158: [Deploy] Make Vibe Host build with Node 24 (add engines to apps/web)

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-158
- **Story ID:** No matching story
- **Analyzed:** 2026-12-25
- **Verdict:** Ready to start

## 1. What the ticket asks for

- The host built the website with Node 22.19.0; the repository requires Node 24.
- Make the host use Node 24, by adding to `apps/web` whichever declaration the host reads (`engines` or `.nvmrc`).
- Keep the root declaration, and keep CI and `CLAUDE.md` on the same version.

**One premise in the ticket is wrong.** `apps/web/package.json` already has `"engines": {"node": "24.x"}`, since commit `bf8c9f4` (SCRUM-49, 2026-12-14), and it is on `dev` and `main`. The host still reported "no Node version declared" while npm warned `EBADENGINE required: node 24.x`. So adding `engines` changes nothing; the remaining option the ticket names is `apps/web/.nvmrc`.

## 2. User story analysis

A technical setup task (Jira type Task): no user-facing outcome of its own, so no user story format or INVEST check.

- **Purpose:** run in production on the Node version that is tested.
- **Main flow:** add `apps/web/.nvmrc` with `24`; the owner redeploys; the build log shows Node 24 and no `EBADENGINE`.
- **Edge cases:** the host ignores `.nvmrc` too; the host has no Node 24 at all; the version files drift apart later.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | A redeployed build log shows Node 24 and no `EBADENGINE` warning | Clear | Needs the owner's host account. Cannot be checked from the repository. |
| 2 | The site still builds and starts, and Home, `/explore` and `/sets` show data | Clear | The host part needs the owner; a local build can be checked. |
| 3 | `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` pass locally | Clear | |
| 4 | Keep the Node version in `CLAUDE.md` and CI the same (scope bullet) | Clear | All say 24 today (`CLAUDE.md`, six `node-version: 24` in `.github/workflows`). |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-145 dry run website | Ticket | Done | Gives the site to redeploy against. Whether that test website still exists is Unknown. |
| Owner redeploys and reads the build log | Ticket, `planning/vibehost-dry-run-steps.md` | Not done | Blocks completion (criteria 1 and 2), not the start. |
| SCRUM-146 (deploy to host) | Jira | Backlog | Benefits from this; not blocked by it. |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Planned work | Task in Sprint 5 | Not in the plan or CSV | Nothing | Leave it: a fix found during the dry run. |
| Current state of `apps/web` | `engines` is only in the root | Nothing | Nothing | The repository is right: it is already in `apps/web` too. |

## 6. Technical approach and subtasks

Proposal:

1. Add `apps/web/.nvmrc` containing `24`. Keep both `engines` entries.
2. Add a Vitest test that the `.nvmrc`, both `engines` entries and the workflows' `node-version` name the same major version.
3. Note in `planning/vibehost-dry-run-steps.md` that the redeployed build log must show Node 24.
4. Run `npm ci`, lint, type check, tests and a local build.
5. Owner: redeploy and check the build log and the three pages.

Size: well under 1 point.

## 7. Risks and open questions

1. Does the host read `.nvmrc`? Unknown; no public documentation was found (web search, 2026-12-25). Only a redeploy settles it. If it does not, the next step is a host setting or a question to MatBao.
2. Why was `engines` ignored? Unknown. `[Inferred]` the host's version detection does not read `engines`, or does not understand `24.x`.

## 8. Verdict

**Ready to start.** The repository change is small and clear. Criteria 1 and 2 can only be met by the owner's redeploy, so the ticket should not be called Done before the build log shows Node 24.

## 9. Auto review

- **Gate:** ASK
- **Reviewed:** 2026-12-25
- **Round:** 1

### Defects
- None

### Needs owner
1. Only your redeploy on Vibe Host can show whether the host now uses Node 24. Should the repository change be built and merged into `dev` now, with you redeploying from `dev` afterwards (on the SCRUM-145 test website, or a new one if you deleted it) and sending back the build log and the result for Home, `/explore` and `/sets`? Proposal: yes; merge the change now and keep SCRUM-158 not Done until that log shows Node 24 and no `EBADENGINE` warning. Why you: the work cannot be finished without an action outside the repository that is not done yet.

### Auto-accepted
- Which declaration to add, since `apps/web/package.json` already has `"engines": {"node": "24.x"}` → add `apps/web/.nvmrc` containing `24`; leave every existing `engines` entry as it is.
- How to keep the versions the same → add a Vitest test that `apps/web/.nvmrc`, the `engines.node` of the root, `apps/web` and `e2e/web` `package.json` files, and every `node-version` in `.github/workflows` name the same major version.
- Where to record the check → add to `planning/vibehost-dry-run-steps.md` that the redeployed build log must show Node 24 and no `EBADENGINE` warning.
- What if the redeploy still shows Node 22 → do not change the required version; SCRUM-158 stays not Done, and the next step is to look for a Node setting on the website's page or ask MatBao.

### Notes
- Section 1 cites the wrong commit: `399b65a` added `"node": ">=24"`; `24.x` came in `bf8c9f4` (SCRUM-49, 2026-12-14). The conclusion (it is on `dev` and `main`) holds.
- There are six `node-version: 24` lines in `.github/workflows`, not five.
- The ticket says the host deploys only `apps/web`; `planning/vibehost-dry-run-steps.md` says the build runs from the repository root. The build log from the redeploy should settle which it is. If it is the root, `apps/web/.nvmrc` may not be read.

### Owner answers
Given in chat on 2026-12-25.

1. Yes: build it and merge into `dev` now; the owner redeploys from `dev` afterwards and sends the build log and whether Home, `/explore` and `/sets` show data. SCRUM-158 stays not Done until the log shows Node 24. The build described in chat with that question adds `.nvmrc` containing `24` in `apps/web` **and at the repository root** (this extends the auto-accepted `apps/web` line).
