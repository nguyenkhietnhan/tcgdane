# Implementation Plan: Privacy policy names what is kept in the browser

**Branch**: `tickets/SCRUM-164` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

Text change to the privacy page and the owner's draft, with a date of its own for the policy.

## Technical Context

Next.js 16, TypeScript, Vitest. No database, migration or dependency.

## Constitution Check

Passes: English UI, no new data collected, the change is tested, no secrets. Unchanged after design.

## Structure

`planning/legal/legal-text-draft.md`, `apps/web/src/app/privacy/page.tsx`, `apps/web/src/lib/site.ts` (`PRIVACY_UPDATED`; `LEGAL_UPDATED` becomes `TERMS_UPDATED`), `apps/web/src/app/terms/page.tsx`, `apps/web/tests/legal-pages.test.tsx`, `apps/web/CLAUDE.md`.
