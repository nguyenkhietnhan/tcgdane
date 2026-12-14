# Implementation Plan: Fix home page prerender error and pin Node version

**Branch**: `tickets/SCRUM-49` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

## Summary

Defer the session read in the top bar's `AccountSlot` to request time with `connection()`, keep the three account-menu states, and pin `engines.node` to `24.x` in three package files. See [research.md](research.md): the error did not reproduce on current code, so this is hardening plus the Node pin.

## Technical Context

**Language/Version**: TypeScript, Node 24, Next.js 16.5.1 (Cache Components on), React 19
**Dependencies**: `@supabase/ssr`, no new ones
**Testing**: Vitest (no DOM), Playwright e2e/web; build and start logs checked by hand
**Constraints**: no visible change; the signed-out fallback stays; free tiers only

## Constitution Check

No principle is affected (no data model, price, money or user-data change; no new service). Pass.

## Project Structure

- `apps/web/src/components/shell/TopBar.tsx`: add `await connection()` in `AccountSlot`.
- `package.json`, `apps/web/package.json`, `e2e/web/package.json`: `engines.node` `24.x`.
- `apps/web/CLAUDE.md`: one sentence on the top bar.
- `e2e/web/regression/guest-access/`: specs for TC-002 and TC-003.

## Phase 1

No data model or contracts. [quickstart.md](quickstart.md) lists the checks.
