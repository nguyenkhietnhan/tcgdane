# Implementation Plan: Vibe Host builds with Node 24

**Branch**: `tickets/SCRUM-158` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

## Summary

Add `.nvmrc` (`24`) at the root and in `apps/web`, guard the version declarations with one Vitest test, and add the build log check to the dry-run steps.

## Technical Context

Node 24, npm workspace, Vitest. No dependency, data, secret or runtime code change.

## Constitution Check

Pass: no new service or cost, no data or access change; the change has a test. Re-checked after design: unchanged.

## Project Structure

```text
.nvmrc
apps/web/.nvmrc
apps/web/tests/node-version.test.ts
planning/vibehost-dry-run-steps.md
```

No `data-model.md` or contracts: build configuration only.
