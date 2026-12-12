# Implementation Plan: Email sign-up, verification, default Main

**Branch**: `tickets/SCRUM-18` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/SCRUM-18-email-sign-up-verification-default-main/spec.md`

## Summary

Visitors sign up with email and password through Supabase Auth. A database trigger creates the profile and the portfolio "Main" in the same transaction as the account. Row-level security on portfolio, holding, watch and profile requires a verified email for every write. A server action handles sign-up and resend, and a route handler completes verification and starts the session. The top bar links to sign-up.

## Technical Context

**Language/Version**: TypeScript 5, Node.js 24, Next.js 16.5 (App Router, `cacheComponents`), React 19

**Primary Dependencies**: adds `@supabase/supabase-js` and `@supabase/ssr` (both free, MIT); existing Sentry

**Storage**: Supabase Postgres, one new migration; Supabase Auth for accounts

**Testing**: Vitest (no DOM, `renderToStaticMarkup`) for the form, validation, error mapping and client helpers; pgTAP for the trigger and the verified-only rule (run by the `database` CI job, no Docker locally)

**Target Platform**: Web on Vercel

**Project Type**: Web application, single codebase

**Performance Goals**: sign-up finishes in under 1 minute for the user (SC-001); no server-side targets

**Constraints**: free tiers only (the built-in Supabase email sender is limited, an owner decision if it is not enough); English UI; no secrets committed; no personal data sent to Sentry

**Scale/Scope**: one page, one route handler, one migration, a small shell change

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions table | Pass. Email only (D16), no contradiction. |
| II MVP scope | Pass. No Google or Apple sign-in, no billing. |
| III Data model | Pass. Uses the existing `profile` with `plan`; no change to variants. |
| V Money | Not affected. |
| VI Isolation and control | Pass. Existing own-rows policies stay; writes also need a verified email. Secrets only in env variables. |
| VII Free tiers | Pass. Two free libraries; custom email sender would need owner approval and is not planned. |
| Stack | Pass. Supabase email auth is the planned stack. |

Re-checked after design: no change.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-18-email-sign-up-verification-default-main/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── sign-up.md
└── tasks.md             # Created by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── sign-up/
│   │   ├── page.tsx            # Page shell, metadata
│   │   ├── SignUpForm.tsx      # Client form (useActionState), resend button with countdown
│   │   └── actions.ts          # Server actions: signUp, resendVerification
│   └── auth/confirm/route.ts   # Verification link: verifyOtp, session, redirect
├── components/shell/           # AccountMenu, MobileMenu: link to /sign-up
└── lib/
    ├── supabase/server.ts      # Server client (cookies)
    ├── supabase/env.ts         # Reads and checks the two public variables
    └── auth.ts                 # Password and email rules, error mapping (pure, tested)
supabase/
├── config.jsonc                # Confirmations on, minimum password 8, email frequency 60s
├── migrations/<timestamp>_sign_up_main_and_verified_writes.sql
└── tests/database/             # New signup test; existing tests updated
tests/                          # auth.test.ts, sign-up form, env, nav
```

**Structure Decision**: single Next.js project as today; no proxy or session refresh is added here, because sign-in and session persistence belong to A-02.
