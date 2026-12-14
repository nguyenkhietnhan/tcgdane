# Implementation Plan: Guest browsing with sign-in prompt

**Branch**: `tickets/SCRUM-20` | **Date**: 2026-12-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/SCRUM-20-guest-browsing-sign-in-prompt/spec.md`

## Summary

Guests already reach home, Explore, Sets and search; nothing blocks them. The work is a shared return-path mechanism and a sign-in prompt: a validator for `?next=` paths, a page-level `SignInPrompt` used by `/portfolio` for signed-out visitors, `next` carried through sign-in, sign-up, forgot-password and their links, a short-lived cookie that carries it through email verification, and a redirect in the proxy for signed-in users who open `/sign-in?next=`.

## Technical Context

**Language/Version**: TypeScript, Node.js 24

**Primary Dependencies**: Next.js 16 (App Router, `cacheComponents`), React 19, `@supabase/ssr`

**Storage**: none new; one short-lived httpOnly cookie (`return-to`)

**Testing**: Vitest (no DOM, `renderToStaticMarkup`), Playwright in `e2e/web`

**Target Platform**: web (Vercel)

**Project Type**: web application (`apps/web`)

**Performance Goals**: no change

**Constraints**: no new dependency, no database change, no hosted-setting change; the verification email text is not changed

**Scale/Scope**: one helper, one component, edits to about 8 existing files

## Constitution Check

- I Decisions table: no conflict (email-only sign-in D16 unchanged).
- II MVP scope: no new scope; add and watch actions are not built here.
- III, IV, V: no data, price or money change.
- VI User data isolation: the cookie holds only an internal path, no personal data; the portfolio check uses the server session.
- VII Free tiers: no new service.

Result: pass, before and after design. No deviations.

## Project Structure

### Documentation (this feature)

```text
specs/SCRUM-20-guest-browsing-sign-in-prompt/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/return-path.md
└── tasks.md
```

### Source Code

```text
apps/web/
├── src/
│   ├── lib/return-path.ts                 # new: validate, build links, cookie name
│   ├── components/auth/SignInPrompt.tsx   # new: page-level prompt
│   ├── app/portfolio/page.tsx             # guest check, shows the prompt
│   ├── app/sign-in/{page,SignInForm,actions}.tsx   # read next, hidden field, redirect to it
│   ├── app/sign-up/{page,SignUpForm,actions}.tsx   # carry next, set the cookie
│   ├── app/forgot-password/{page,ForgotPasswordForm}.tsx  # keep next on links
│   ├── app/auth/confirm/route.ts          # read and clear the cookie after verification
│   └── proxy.ts                           # signed-in + valid next goes to next
└── tests/
    ├── return-path.test.ts
    ├── sign-in-prompt.test.tsx
    └── proxy.test.ts (extend if present)
e2e/web/tickets/SCRUM-20/, e2e/web/regression/{guest-access,sign-in,search}/   # step 8
```

**Structure Decision**: extend the existing auth pages; one shared helper in `src/lib`.

## Complexity Tracking

None.
