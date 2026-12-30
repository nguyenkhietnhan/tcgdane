# Implementation Plan: Terms, privacy and takedown pages

**Branch**: `tickets/SCRUM-154` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

Three static pages with the owner's text, a footer with the fan-made line and links, links on sign-up, breadcrumb names and a `/contact` redirect.

## Technical Context

Next.js 16 App Router, TypeScript, CSS Modules; Vitest with `renderToStaticMarkup`. No database, no migration, no new dependency.

## Constitution Check

Passes: English UI, no user data read or collected, automated tests for the change, secrets none (the contact address is public by the owner's choice). Re-checked after design: unchanged.

## Structure

- `apps/web/src/app/{terms,privacy,takedown}/page.tsx`; `apps/web/src/components/legal/` (shared wrapper and styles)
- `apps/web/src/lib/site.ts` (contact address, legal links), `components/shell/Footer.tsx`, `app/sign-up/page.tsx`, `lib/nav.ts`, `next.config.ts`
- `apps/web/tests/legal-pages.test.tsx`
