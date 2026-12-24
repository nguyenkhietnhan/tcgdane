# Implementation Plan: resending the sign-up email

**Branch**: `tickets/SCRUM-157` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

## Summary

The sign-in library answers success and sends nothing for an already verified account. The resend action now checks for a verified account first and sends its own "already verified" email; every other address goes to the library as before.

## Technical Context

TypeScript, Next.js 16 server action, Better Auth 1.7.31, PostgreSQL (role `app_auth`), nodemailer, Vitest. No migration, no new dependency, no new setting.

## Constitution Check

Passes before and after design: N5/N9 sign-in unchanged (I, II); no secrets or personal data in reports (VI); free mail, existing limits (VII).

## Changes

- `apps/web/src/lib/auth-server/db.ts`: `verifiedEmail(email)` returns the stored address of a verified account, else null.
- `apps/web/src/lib/auth-server/mail.ts`: `sendMail` takes the closing line; `sendAlreadyVerifiedMail(to, link)` has its own wording.
- `apps/web/src/app/sign-up/actions.ts`: `resendVerification` sends the new email for a verified account, after the same limits, with a 500 ms floor; a failure is reported like a failed verification email.

No data model or external contract changes, so no `data-model.md` or `contracts/`.
