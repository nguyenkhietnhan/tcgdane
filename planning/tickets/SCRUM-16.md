# SCRUM-16: F-04 App shell, nav, Sentry

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-16
- **Story ID:** F-04
- **Analyzed:** 2026-12-10
- **Verdict:** Ready to start

## 1. What the ticket asks for

- A top navigation bar on every page: Explore, Sets, Portfolio, search, currency selector, account menu. It works on phones and desktops. English only.
- Errors from the browser and from the server are sent to Sentry.
- Shared loading, empty and error components that later screens reuse.

3 points, Sprint 0 (ends 2026-12-13), priority High, labels Must and EP0, epic SCRUM-5. Jira status is **In Progress** and a branch is linked. No comments.

## 2. User story analysis

**Type: user story with a technical half.** The navigation is user-facing. The Sentry and shared-state work is setup with no user outcome of its own.

- **Who, what, why:** a user wants consistent navigation (Jira). The owner also wants errors visible (inferred from the Sentry criterion).
- **Format:** the story line "As a user, I want consistent navigation" has no "so that". The Sentry criterion does not belong to that story.
- **Suggested rewrite (proposal, not agreed):** "As a user, I want the same top bar on every page, so that I can move around without getting lost." Treat Sentry and shared states as a technical task in the same ticket.

| Criterion | Rating | Reason |
|---|---|---|
| Independent | Partial | Needs F-01 (merged). Blocks A-01 and P-03. Its targets (catalog, portfolio, auth) do not exist yet. |
| Negotiable | Pass | Nothing prescribes the design. |
| Valuable | Pass | Every later screen sits inside the shell. |
| Estimable | Pass | 3 points is plausible, see section 6. |
| Small | Pass | One shell, one Sentry setup, three small components. |
| Testable | Partial | Sentry capture and "responsive" need a stated check (section 3). |

**Main flow:** open any page, see the top bar, click Explore, Sets or Portfolio, the page changes and the bar stays.

**Edge cases:**
- Target pages do not exist yet (catalog, portfolio): links must not 404.
- No account system yet (A-01 is later): the account menu has nothing to show.
- Narrow screens: six items do not fit in a row.
- Sentry has no DSN (local dev, CI, forks): the app must still build and run.
- Preview deployments are login-protected: Sentry events from previews need an environment tag.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Top bar has Explore, Sets, Portfolio | Clear | Pass/fail test: three links in the bar. Where they lead is not stated (Q1). |
| 2 | Top bar has search | Ambiguous | Icon, input, or a link to Explore? Search needs the catalog (E2), so it cannot work yet. Proposal: a search input that is disabled or goes to a placeholder until E2. |
| 3 | Top bar has currency selector | Ambiguous | P-03 owns USD/VND switching and saving to the profile. Proposal: F-04 ships the control showing USD only, with no persistence. |
| 4 | Top bar has account menu | Ambiguous | Auth arrives in A-01. Proposal: a signed-out menu with a "Sign in" item that goes nowhere yet. PRD US-1.1 says visitors browse signed out. |
| 5 | Responsive | Ambiguous | No breakpoints or target devices. Proposal: usable at 360 px wide with no horizontal scroll, and a menu button below about 768 px. |
| 6 | English only | Clear | All visible text is English (PRD D13). `<html lang="en">` is already set. |
| 7 | Sentry captures client errors | Ambiguous | Capture is clear. Proof is not: Proposal is a deliberate test error visible in the Sentry project from the production site. |
| 8 | Sentry captures server errors | Ambiguous | Same as 7, from a server render or route handler. |
| 9 | Shared loading, empty and error components | Ambiguous | "Exist" does not say where they are used. Proposal: three components under `src/components/`, one visible example of each, plus Next's route-level `loading`, `error` and `not-found`. |
| M1 | Accessibility (keyboard, focus, labels) | Missing | Not in the ticket. A nav bar that cannot be used by keyboard would fail a basic review. Proposal: keyboard operable, visible focus, labelled controls. |
| M2 | Secrets and privacy for Sentry | Missing | DSN and any auth token go in env vars. Names go in `.env.example`, values never in git (`CLAUDE.md`). Proposal: do not send user email or IP. |

Plan Definition of Done: CI green, preview deployed, no new Sentry errors. No analytics event applies (PRD 13 lists `search_performed`, but it belongs to the search story).

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-13 F-01 Repo, CI/CD, hosting | Jira link, plan, CSV | **Blocked** (all work merged, closing waits on this ticket) | Does not block the start. The code is merged. See circular link below. |
| Sentry account and project | Implied | Unknown | Blocks the Sentry criteria only. Free plan needed (PRD D12). Needs the DSN. |
| Sentry support for Next.js 16.5 and React 19 | Implied | Unknown | Verify the SDK supports this version before choosing the setup. |
| SCRUM-18 A-01 Email sign-up | Jira link, plan | Backlog | Blocked by this ticket. Gets the account menu from here. |
| SCRUM-27 P-03 USD to VND, currency selector | Jira link, plan | Backlog | Blocked by this ticket. Gets the selector from here. |
| SCRUM-14 F-02 Database schema | Plan | To do (not checked live) | Independent. Can run before or after. |

**Circular link to fix:** Jira says SCRUM-16 "is blocked by" SCRUM-13, and SCRUM-13 is in status Blocked waiting on SCRUM-16 (its Sentry check). That is a start-versus-finish dependency, not a deadlock, because F-01's code is merged. Proposal: add a one-line Jira comment on SCRUM-13, or remove the link once F-01 is Done.

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Status | In Progress | To Do | n/a | Expected progress, not a conflict. |
| Scope and points | 3 points, same criteria | Same (plan F-04, CSV) | n/a | None. |
| Nav items | Explore, Sets, Portfolio | Same | Appendix A [Observed]: also Shop, Showcase, About Us and a notification bell | Keep the ticket. The plan is newer and the extra items are out of the MVP. |
| Currency selector | Part of the bar | P-03 builds switching | Appendix A shows "USD" | Split as in the proposal for row 3. |

No real conflicts.

## 6. Technical approach and subtasks

Stack: Next.js App Router, React 19, TypeScript, Vitest (`CLAUDE.md`). Proposals:

1. **Placeholder routes** `/explore`, `/sets`, `/portfolio` with the shared empty state. Check: the links resolve, no 404.
2. **Top bar component** in the root layout, with the six controls and a mobile menu. Check: component test for the links, and a manual check at 360 px and 1280 px.
3. **Shared components** `Loading`, `EmptyState`, `ErrorState` and route files `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`. Check: unit tests render each one.
4. **Sentry setup** for client, server and edge. Env var names added to `.env.example`; no DSN means Sentry stays off. Source map upload only when a token exists, so CI builds without it. Check: build passes with and without the DSN.
5. **Prove capture** with a temporary test error on a preview or production, seen in Sentry, then removed in a follow-up commit (per the `CLAUDE.md` branch rule). Add the production check to SCRUM-13 T030.
6. **Docs:** update the README and the env var list.

Size: about 9 focused hours. Plausible, but the Sentry setup on a new Next.js version is the likeliest overrun. Estimate unchanged.

## 7. Risks and open questions

1. **Sentry account and DSN:** do you already have a Sentry project on the free plan? Without it the Sentry criteria cannot be completed. This does not block the navigation work.
2. **Where do the nav links lead** while the catalog and portfolio do not exist? Proposal: placeholder pages with the empty state.
3. **How much of search, currency and the account menu belongs in F-04?** Proposal: UI shell only. Behaviour comes from E2, P-03 and A-01.
4. **Sentry and Next.js 16.5 compatibility:** Unknown. Check the SDK release notes before installing.
5. **Sentry events from previews:** tag the environment so previews do not pollute production. Treat as a setting to choose while building.
6. **Sprint timing:** Sprint 0 ends 2026-12-13 and F-02 and F-03 are also in it. Three days left.

## 8. Verdict

**Ready to start.** Its only dependency (F-01) is merged, and work is already in progress. The ambiguities in rows 2 to 5 and 9 have sensible defaults and can be settled during the work. Only the Sentry proof needs an external account (Q1). Add the "UI shell only" decision (Q3) to the ticket so P-03 and A-01 do not duplicate or contradict it.
