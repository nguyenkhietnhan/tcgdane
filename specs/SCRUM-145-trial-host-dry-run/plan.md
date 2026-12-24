# Implementation Plan: Trial host dry run

**Branch**: `tickets/SCRUM-145` | **Spec**: [spec.md](spec.md) | **Research**: [research.md](research.md)

## Summary

Make sign-in mail work with an SMTP service, write the owner's dry-run step list, and record the answers and decisions.

## Technical Context

TypeScript, Next.js 16, nodemailer, PostgreSQL 16, Vitest. No new dependency, no migration, no new screen.

## Constitution Check

- No paid service beyond what the owner confirmed (Vibe Host Plus, Resend free tier): pass.
- No secret in the repository; settings are environment variables: pass.
- Nothing applied to the host by Claude: pass.
- No data model or access rule change: pass.

## Changes

- `apps/web/src/lib/auth-server/mail.ts`: `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM`.
- `apps/web/tests/mail.test.ts` (new); `apps/web/tests/local-env.test.ts`: the three names.
- `apps/web/.env.example`, `apps/web/CLAUDE.md`.
- `planning/vibehost-dry-run-steps.md` (new).
- `planning/vibehost-migration-plan.md`, `planning/tcgdane-prd-v3.md`: answers and decisions.

No data-model or contracts documents: no entity or public interface changes.

## Validation

`npm run lint`, `npm run typecheck`, `npm test`; a root `npm ci && npm run build && npm start` with no `.env.local`, as a host would; the restore steps tried on a throwaway local database.
