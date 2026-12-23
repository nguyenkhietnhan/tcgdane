# SCRUM-134: UI-01 Tailwind, design tokens and base components

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-134
- **Story ID:** UI-01
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## Changes since last analysis

2026-12-23, verdict then: Ready to start. The gate found that the unlayered global rules in `globals.css`
would override Tailwind's utilities; section 6 now deals with it. No ticket change.

## 1. What the ticket asks for

Add Tailwind and the Inter font, define the colours, radii and type scale of
`planning/design/hobbyai-reference.md`, and build the shared base components later screens will use.

## 2. User story analysis

Technical foundation worded as a story; no INVEST check. Main flow: tokens, then components. Edge case: the
pages not yet redone must stay usable.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Tailwind and Inter added; tokens follow the reference | Clear | Reference section 1 lists them. |
| 2 | Button, input, select, pills, segmented control, table, dialog, empty state exist | Clear | Reference section 3 gives their sizes. |
| 3 | Short process (reference image instead of a spec); lint, type check, tests pass | Clear | A short spec is still written for the pipeline. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| Local-first phase 2 (data layer) | plan | Done | None |
| `tailwindcss`, `@tailwindcss/turbopack` | npm | Free, to add | None |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| CSS Modules | - | Remove page by page as screens are redone | - | Keep them now |

## 6. Technical approach and subtasks

- Proposal: use Tailwind's theme and utilities without its global reset (preflight), so that pages not yet
  redone keep their look. The reset can come when the last page is redone.
- Declare the layer order `theme, base, components, utilities` and move the existing `*`, `html`, `body`,
  `a` and `:focus-visible` rules of `globals.css` into `@layer base`: unlayered rules would beat every utility.
  CSS Modules stay unlayered, so old pages keep their look. Without preflight the components set their own
  browser resets (font, border, background).
- Check the built CSS in a real browser: a padding utility and a link colour utility take effect.
- Proposal: tokens follow the reference (light theme). The reference measured no dark theme; the app has one
  today, so keep it with values of our own.
- Inter through `next/font` (served by the app itself).
- Components in `apps/web/src/components/ui/`; the existing `EmptyState` is restyled and keeps its interface.
- Tests: static markup tests for each component; screenshot check of existing pages.

## 7. Risks and open questions

1. (Settle during work) The page background and font change on every page.
2. (Settle during work) The components have no screen of their own until UI-02 to UI-04 use them.

## 8. Verdict

Ready to start.

## 9. Auto review

- **Gate:** PASS
- **Reviewed:** 2026-12-23
- **Round:** 2

### Defects
None

### Needs owner
None

### Auto-accepted
- Tailwind's global reset (preflight) → leave it out until the last page is redone; use only the theme and utilities.
- Global element rules in `globals.css` → declare the layer order `theme, base, components, utilities` and move the `*`, `html`, `body`, `a` and `:focus-visible` rules into `@layer base`; CSS Modules stay unlayered; components set their own browser resets; check in a real browser that a padding utility and a link colour utility take effect.
- Dark theme (the reference measured none; the app follows the system setting today) → keep it following the system setting, with our own values for the new tokens; no theme switch.
- CSS Modules → keep them; each is removed when its page is redone.
- Inter → load it with `next/font`, served by the app itself.
- Component location → `apps/web/src/components/ui/`; the existing `EmptyState` is restyled, its current `title` and `message` props keep working, and any icon or button prop is optional.
- Sizes the reference does not give (button, input, select, segmented control) → follow its control values: 32px high, 6px radius, the listed control border and fills.
- "Reference image instead of a spec" → the pipeline still writes a short spec.
- Browser check (plan, phase 6) → screenshot the existing pages at 360px and 1440px; change Playwright tests only where the new styles require it.
- New packages → `tailwindcss` and `@tailwindcss/turbopack` (official, free; the setup in the bundled Next.js CSS guide).

### Notes
- Section 4 does not mention that this ticket blocks SCRUM-135, SCRUM-136 and SCRUM-142.
- `apps/web/CLAUDE.md` says styling is CSS Modules and `globals.css`; update that line in this ticket.
- Section 3 says the reference gives the components' sizes; it gives none for button, input, select or segmented control.

### Owner answers
(Left for the owner. Keep whatever is written here.)
