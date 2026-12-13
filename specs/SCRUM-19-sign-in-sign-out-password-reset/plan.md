# Implementation Plan: Sign-in, sign-out, password reset

**Branch**: `tickets/SCRUM-19` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/SCRUM-19-sign-in-sign-out-password-reset/spec.md`

## Summary

Add email-and-password sign-in, sign-out and password reset on top of the Supabase Auth setup from A-01. A Next.js proxy refreshes the session cookie on every request and keeps signed-in users off the sign-in pages. Server actions do sign-in, sign-out, reset request and new password. The reset email reuses `/auth/confirm` with a new `recovery` type. The top bar shows the account state. No database change.

## Technical Context

**Language/Version**: TypeScript, Node.js 24, Next.js 16 (App Router, `cacheComponents` on), React 19

**Primary Dependencies**: `@supabase/ssr`, `@supabase/supabase-js` (already installed for A-01), `@sentry/nextjs`

**Storage**: Supabase Auth only (sessions in cookies); no new tables or migrations

**Testing**: Vitest (no DOM; `renderToStaticMarkup` for components, mocked Supabase client for actions and routes). Playwright specs come later from the test cases.

**Target Platform**: Web, Vercel; local Supabase for development

**Project Type**: web-app (`apps/web`)

**Performance Goals**: sign-in to portfolio page under 30 seconds for the user (SC-001); proxy adds one auth call per page request

**Constraints**: free tiers (the free email sender limits reset mails, so a rate-limit message is shown); no secrets or personal data in logs or Sentry (FR-015); fixed redirect targets only

**Scale/Scope**: five pages or routes (`/sign-in`, `/forgot-password`, `/reset-password`, `/auth/confirm` extended, sign-out action), one proxy, one top-bar change

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table | Pass. D16 email only; no new decision. |
| II MVP scope | Pass. No Google or Apple, no billing. English only. |
| III Data model | Pass. No schema change. |
| IV Price data | Not applicable. |
| V Money | Not applicable. |
| VI Isolation, secrets | Pass. No secrets in files; sessions are httpOnly cookies set by Supabase. Account deletion is a later story. |
| VII Free tiers | Pass. Uses the existing Supabase and Vercel free tiers. |
| Stack | Pass. Same stack. |

Re-checked after design: still pass.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-19-sign-in-sign-out-password-reset/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/sign-in.md
├── checklists/requirements.md
└── tasks.md
```

### Source code (repository root)

```text
apps/web/src/
├── proxy.ts                       # session refresh, redirect signed-in users away from sign-in pages
├── lib/
│   ├── auth.ts                    # extended: sign-in and reset messages, validation, error mapping
│   └── supabase/proxy.ts          # session refresh helper used by proxy.ts
├── app/
│   ├── sign-in/                   # page, SignInForm, actions (signIn, signOut), state
│   ├── forgot-password/           # page, form, action (requestReset)
│   ├── reset-password/            # page, form, action (setNewPassword)
│   └── auth/confirm/route.ts      # extended: type recovery
└── components/shell/
    ├── TopBar.tsx                 # reads the user inside Suspense
    └── AccountMenu.tsx            # signed-out and signed-in variants
supabase/
├── config.jsonc                   # recovery template, otp_expiry
└── templates/recovery.html        # reset email
apps/web/tests/                    # Vitest for each piece
```

**Structure Decision**: extend the A-01 layout (one folder per page, shared rules in `lib/auth.ts`). Next.js 16 calls middleware `proxy`, so the file is `src/proxy.ts`.

## Complexity Tracking

No constitution violations.
