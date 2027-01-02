# Implementation Plan: Account deletion

**Branch**: `tickets/SCRUM-127` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

## Summary

A private `/account` page with a ticked confirmation. A server action deletes the signed-in collector's `app_user` row (foreign keys cascade to sessions, sign-in methods, profile, portfolios, holdings, watches) and their pending reset links, in one statement, as the role `app_auth`. It then clears the sign-in cookies.

## Technical Context

TypeScript, Next.js 16, Node 24; PostgreSQL 16 (`db/`); Better Auth; Vitest, pgTAP. No new dependency, no migration.

## Constitution Check

- VI User data isolation and control: pass. The user id comes from the checked session only; pgTAP proves the other user's rows stay; deletion is the principle's requirement.
- VII Simplicity: pass. One page, one query.
- Errors go to Sentry without personal data: pass.

## Structure

- `apps/web/src/lib/auth-server/db.ts`: `deleteAccount(userId)`
- `apps/web/src/app/account/`: `page.tsx`, `actions.ts`, `state.ts`, `DeleteAccountForm.tsx`
- `apps/web/src/components/shell/AccountMenu.tsx`: link
- `apps/web/src/app/page.tsx`: "account deleted" notice
- `db/tests/account_deletion.test.sql`; `apps/web/tests/account-actions.test.ts`, `account-menu.test.tsx`
