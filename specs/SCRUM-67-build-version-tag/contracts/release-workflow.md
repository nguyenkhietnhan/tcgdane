# Contract: release workflow and version script

## Workflow `.github/workflows/release.yml`

- Triggers: `push` to `main` and `dev`; `workflow_dispatch` with input `bump` (`patch` | `minor` | `major`, default `patch`).
- Permissions: `contents: write`. Concurrency group `release`, no cancel.
- Secrets (optional): `VERCEL_DEPLOY_HOOK_PROD`, `VERCEL_DEPLOY_HOOK_DEV`.
- Effects: one annotated tag per run (see data model); on `main` a GitHub Release; optionally a POST to a deploy hook. No commit to any branch.

## CLI `node apps/web/scripts/next-version.ts`

- Input: tag names, one per line, on stdin. Arguments: `--branch main|dev`, `--bump patch|minor|major` (default patch).
- Output: the tag to create on stdout, nothing else. Exit 1 with a message on stderr when no stable tag exists or an argument is invalid.

## Build `apps/web/scripts/build.ts`

- Environment read: `VERCEL_GIT_COMMIT_SHA`, `VERCEL_GIT_COMMIT_REF`, optional `GITHUB_TOKEN`.
- Sets `NEXT_PUBLIC_APP_VERSION` and runs `next build`; never fails because of the lookup.
