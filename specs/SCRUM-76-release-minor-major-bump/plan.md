# Implementation Plan: Release to main as a minor or major version

**Branch**: `tickets/SCRUM-76` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

## Summary

The regression skill marks its merge into `main` with `[bump:minor]` or `[bump:major]`; the release workflow reads the marker from the head commit's subject and tags accordingly. The parsing is a small pure function beside the existing tag calculation.

## Technical Context

**Language/Version**: TypeScript on Node.js 24 (run directly by Node in the workflow), Bash in GitHub Actions, Markdown (skill and guide)
**Primary Dependencies**: none new (`git`, `gh`)
**Storage**: git tags; the skill's state file `.specify/run/regression-<V>.json`
**Testing**: Vitest (`apps/web/tests/release/`)
**Target Platform**: GitHub Actions
**Project Type**: release tooling in an npm workspace
**Performance Goals**: N/A
**Constraints**: `next-tag.ts` keeps no imports; the commit message is data only; a public repository
**Scale/Scope**: 6 files

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table | No product decision touched. Pass |
| II MVP scope | Tooling only. Pass |
| III-V Data model, prices, money | Not touched. Pass |
| VI Isolation, secrets | No user data, no new secret; the commit message is never run as shell text. Pass |
| VII Free tiers | No new service or dependency. Pass |

Re-checked after design: unchanged.

## Project Structure

```text
apps/web/src/lib/release/next-tag.ts          # + bumpFromMessage
apps/web/scripts/next-version.ts              # reads COMMIT_MESSAGE when --bump is not given
apps/web/tests/release/next-tag.test.ts       # + parsing tests
apps/web/tests/release/next-version.test.ts   # new: the script end to end
.github/workflows/release.yml                 # push: pass the message, not --bump
.claude/skills/run-regression-test/SKILL.md   # bump argument, confirmation, marker, expected tag
CLAUDE.md                                     # "Build versions"
```

Design documents: [research.md](research.md), [contracts/release-bump.md](contracts/release-bump.md), [quickstart.md](quickstart.md). No data model: nothing is stored beyond two fields in the skill's state file, listed in the contract.
