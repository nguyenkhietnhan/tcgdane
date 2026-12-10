# Quickstart: Validate the Delivery Pipeline

Run these after implementation. They map to the spec's success criteria.

## Prerequisites

- Node.js 24 and npm, signed-in `gh` CLI, a Vercel account linked to the GitHub repository.

## 1. Local commands (FR-001, FR-007, SC-006)

From a fresh clone: `npm ci`, then `npm run dev` (page loads), `npm run build`, `npm run lint`, `npm run typecheck`, `npm test`. All succeed.

## 2. Checks catch problems (SC-003)

On a throwaway branch, introduce each of: a lint error, a type error, a failing test. Confirm the matching local script and the CI step fail. Also confirm `npm test` fails when the test file is temporarily removed.

## 3. Pull request preview (US2, US3, SC-002)

Open a pull request with a visible text change. Confirm the three checks appear, the preview address loads the change, and production does not show it.

## 4. Production deploy (US1, SC-001)

Merge the pull request once green. Confirm the production address shows the change within 10 minutes without manual steps.

## 5. Secrets (US4, SC-004)

Create `.env.local` with a dummy value. Confirm `git status` does not list it. Confirm `.env.example` is tracked and holds names only. Search the history for secret values and find none.

## 6. Cost and docs (SC-005, FR-011, FR-012)

Confirm GitHub and Vercel are on free plans. Confirm `CLAUDE.md` lists the commands and `README.md` shows F-01 as landed, and states the merge-on-green rule.
