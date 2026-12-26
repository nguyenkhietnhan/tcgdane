# Implementation Plan: Code parts for the switch to the host

**Branch**: `tickets/SCRUM-147` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

An Umami sender behind the existing analytics wrapper, an `APP_ENV` label, an opt-in Cloudflare visitor address, and written owner steps.

## Technical Context

TypeScript, Next.js 16, Vitest; no new dependency, no database change. New settings: `NEXT_PUBLIC_UMAMI_WEBSITE_ID` and `APP_ENV` (read at build), `TRUST_CF_CONNECTING_IP` (read at run time).

## Constitution Check

Pass: no personal data in analytics, secrets stay in host settings, tests cover the new behaviour, no paid service. Re-checked after design: unchanged.

## Design

- `src/lib/analytics/umami.ts`: `umamiSender(websiteId, fetch)` posts `{type:"event",payload}` to `https://gateway.umami.is/api/send` with `credentials:"omit"`, `referrerPolicy:"no-referrer"`, `keepalive`. No third-party script.
- `src/components/analytics/Analytics.tsx`: set `window.tcgAnalytics` in an effect before the page-view effect when the ID is set.
- `next.config.ts`: `NEXT_PUBLIC_APP_ENV = APP_ENV || VERCEL_ENV || "development"`.
- `src/lib/auth-server/limits.ts`: `clientAddress(headers, env = process.env)`.
- Privacy page, legal draft, `.env.example`, `apps/web/CLAUDE.md`, `planning/vibehost-switch-steps.md`.
