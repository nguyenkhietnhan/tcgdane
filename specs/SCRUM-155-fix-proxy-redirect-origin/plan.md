# Implementation Plan: Redirects use the site's public address

**Branch**: `tickets/SCRUM-155` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

## Summary

The confirm route and the proxy build redirect addresses from `request.url`, which behind a proxy is the internal origin. Build them on `appUrl()` (`AUTH_URL`, else `APP_URL`), the same address the emailed links use.

## Technical Context

TypeScript, Next.js 16 (`apps/web`), Better Auth, Vitest. No database, dependency or environment variable change. No unknowns.

## Constitution Check

Pass: the address stays an environment variable, return paths stay validated by `safeReturnPath`, sign-in behaviour gets automated tests. Re-checked after design: unchanged.

## Changes

- `apps/web/src/app/auth/confirm/route.ts`: all three redirect targets use `appUrl()`.
- `apps/web/src/proxy.ts`: the signed-in redirect uses `appUrl()`.
- `apps/web/tests/confirm-route.test.ts`, `apps/web/tests/proxy.test.ts`: full-address assertions with an internal request URL.

No data model or interface contract changes.
