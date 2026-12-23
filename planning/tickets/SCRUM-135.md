# SCRUM-135: UI-02 App shell: sidebar, breadcrumb, header search, currency and account menus

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-135
- **Story ID:** UI-02
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## 1. What the ticket asks for

One navigation frame for every page: a sidebar on a desktop, a bottom or slide-out menu at 360px, a
breadcrumb, header search, currency and account menus, and three known layout bugs fixed.

## 2. User story analysis

As a user, I want consistent navigation so that I can move around on a phone or a desktop. Independent
(after UI-01), valuable, estimable (5 points), testable: Pass on each INVEST point.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Sidebar (Home, Explore, Sets, Portfolio), breadcrumb, header search, currency and account menus on desktop | Clear | Sizes in `planning/design/hobbyai-reference.md`. |
| 2 | A bottom or slide-out menu at 360px | Clear | Either is allowed. |
| 3 | B1 sign-in button overlaps text; B2 search panel overflows; B6 pages touch the edge | Clear | `planning/hobbyai-gap-analysis.md`. |
| 4 | Playwright tests updated for the new structure | Clear | |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-134 (tokens) | Jira link | Done | None |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| Watchlist in the sidebar | Not listed | Local-first plan: "later Watchlist" | - | Leave it out until it exists |

## 6. Technical approach and subtasks

Proposals.
- At 360px: a bottom bar with the four sections. Search, currency and account stay behind the existing
  Menu button, which closes when the page or the bar is used.
- One navigation element, styled as sidebar or bottom bar (breakpoint 768px, as today).
- Breadcrumb built from the address only; a detail page is named by its kind ("Card", "Set",
  "Portfolio"), so no extra database read.
- The shell gives pages their margin; pages drop their own side padding.
- Tests: Vitest for the shell and breadcrumb; the Playwright assertion that looked for the section links
  in the top bar looks in the navigation instead; screenshots at 360px, 768px and 1440px.

## 7. Risks and open questions

1. (Settle during work) Existing browser tests depend on the top bar.
2. (Settle during work) The bottom bar must not cover page content.

## 8. Verdict

Ready to start.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 1

### Defects
- None

### Needs owner
None

### Auto-accepted
- Phone navigation at 360px (a bottom bar or a slide-out menu) → a bottom bar with Home, Explore, Sets and Portfolio; header search, currency and account stay behind the Menu button, which closes when the page or the bar is used.
- Sidebar and bottom bar markup and switch point → one navigation element, styled as a sidebar from 768px and as a bottom bar below it.
- Breadcrumb content → built from the address only, with no extra database read; a detail page is named by its kind ("Card", "Set", "Portfolio").
- Page margins (B6) → the shell gives every page its margin; pages drop their own side padding.
- Watchlist in the sidebar → left out until the watchlist exists (PRD v4 section 4 puts it after launch).
- Bottom bar and page content → the bar must not cover page content; the layout leaves room for it.
- How it is tested → Vitest for the shell and breadcrumb; the browser assertion that looked for section links in the top bar looks in the main navigation instead, and other browser tests that depend on the top bar are updated; screenshots at 360px, 768px and 1440px.

### Notes
- Section 5 shows "-" for the PRD on Watchlist; PRD v4 does say "Watchlist after launch", which matches the recommendation.
- `planning/tcgdane-v4-backlog.csv` still shows UI-01 and UI-02 as Backlog, although SCRUM-134 is Done in Jira.
- This review judged the report against the ticket and planning files; it did not review the uncommitted implementation.

### Owner answers
(Left for the owner. Keep whatever is written here.)
