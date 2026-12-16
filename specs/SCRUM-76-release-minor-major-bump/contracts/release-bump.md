# Contract: release bump

## Marker

The first line of the head commit message on `main`, trailing whitespace removed, ends with exactly `[bump:minor]` or `[bump:major]`. Anything else means patch.

## `next-version.ts`

`<tags> | [COMMIT_MESSAGE=...] node apps/web/scripts/next-version.ts --branch main|dev [--bump patch|minor|major]`

Bump used: `--bump`, else the marker in `COMMIT_MESSAGE`, else patch. Ignored on `dev`.

## `release.yml`

- `push`: passes `COMMIT_MESSAGE`, no `--bump`.
- `workflow_dispatch`: passes `--bump` from the input, no message.
- The check for an existing tag on the commit is unchanged.

## Skill

`/run-regression-test <version|latest> [patch|minor|major]` (default `patch`; a lone bump word means `latest`; anything else stops the run).

State file fields added: `bump`, `expected_tag`.
