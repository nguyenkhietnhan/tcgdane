# SCRUM-136: UI-03 Card tile and list row with price, change and add button

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-136
- **Story ID:** UI-03
- **Analyzed:** 2026-12-23
- **Verdict:** Ready to start

## Changes since last analysis

2026-12-23, verdict then: Ready to start. The gate (round 1) found the missing "Stale" mark and an
unreported difference with PRD v4's add flow. The analysis now builds the PRD v4 add flow instead of
linking to the card page, and adds the stale mark. No ticket change.

## 1. What the ticket asks for

One way to show a card: a grid tile and a list row with the same facts and price, an add button, and fixes
for two display bugs ("None" as a rarity, rows without an image).

## 2. User story analysis

As a collector, I want every card shown the same way so that I can scan prices quickly. Valuable,
estimable (5 points), testable and independent after UI-01: Pass.

## 3. Acceptance criteria

| # | Criterion | Mark | Note |
|---|---|---|---|
| 1 | Tile: image, name, number, set, rarity, price, change with up/down marker, add button; a list row adds quantity owned | Clear | The add button's behaviour is in PRD v4 section 3. |
| 2 | Placeholder for a missing image; "None" never shown as a rarity (B3, B4) | Clear | |
| 3 | A missing price shows a dash | Clear | |
| 4 | A price older than 48 hours is marked stale | Clear | Constitution, `CLAUDE.md`, PRD v4 section 2. |

## 4. Dependencies and blockers

| Item | Source | Current status | Effect |
|---|---|---|---|
| SCRUM-134 (tokens) | Jira link | Done | None |
| Blocks SCRUM-137 to SCRUM-141 | Jira links | Backlog | They use the tile |

## 5. Conflicts between Jira, sprint plan and PRD

| Topic | Jira says | Plan / CSV says | PRD says | Recommended |
|---|---|---|---|---|
| What `+` does | "add button" | "add button" | v4 (draft) section 3: adds to the default collection "Main" when there is one, otherwise a small dialog | Build it as PRD v4 says |

The design reference also shows the language on the tile; the ticket does not list it, so it is left out.

## 6. Technical approach and subtasks

Proposals, except the add flow, which is PRD v4 section 3.
- `CardTile` and `CardRow` components; price and change worded by the rules search already uses
  (`describeRowPrice`: USD or VND, sign and ▲▼, dash without a price or rate).
- A "Stale" mark beside a price older than 48 hours, by the rule in `lib/browse/freshness.ts`.
- `+` adds one of the printing whose price is shown (or the first printing when none has a price) to the
  collector's default portfolio, with the add form's own defaults: condition Near Mint, quantity 1, today,
  no cost. The tile then says where it was added. It reuses the existing add action, so verification,
  ownership and merging (D19) are unchanged.
- When that cannot happen, a small dialog says why and offers the way on: signed out (sign in), no
  portfolio (create one), or the save was refused. The card page stays the place to choose printing,
  condition and cost. A card with no printing has no `+`.
- The tile and row are first used by Explore (SCRUM-137), then SCRUM-138 to SCRUM-141.
- One helper hides the rarity "None"; use it in search results, the set page grid and the card page too.
- Tests: static markup tests of tile and row (values, dash, stale, placeholder, no "None", markers), and of
  the defaults the add button sends. Browser coverage comes with SCRUM-137's page.

## 7. Risks and open questions

1. (Settle during work) The components have no screen until SCRUM-137.
2. (Settle during work) A one-press add records no cost, so it does not count towards profit and loss until
   the collector adds the holding with a cost. This is how a holding without cost already behaves.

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
- What does `+` do? → It follows PRD v4 section 3: one press adds 1 to the collector's default portfolio (`is_default`, "Main" at sign-up, whatever its name now), condition NM (none for a graded printing), today's local date, no cost, through the existing `addHolding` action. The tile or row then confirms the portfolio and printing added.
- Which printing is priced and added, and is it named? → The one `rowPrice` picks, else the first in the same order; its finish is shown by the price, as search rows do. A card with no printing has no `+`.
- What happens when the add cannot happen? → A small dialog: signed out, a sign-in link that returns to `/cards/<id>`; no default portfolio, a link to `/portfolio`; refused (for example unverified email) or failed, the action's message.
- Can a double press add twice? → The button is off while a save is pending; a later press adds another copy and merges under D19.
- Is a price older than 48 hours marked? → Yes: a "Stale" text mark next to the price, by the rule in `src/lib/browse/freshness.ts`.
- Which pages use the tile and row in this ticket? → None; they are built and tested here, first used by Explore (SCRUM-137), then SCRUM-138 to SCRUM-141.
- Is the language shown on the tile? → No; the Jira criterion and PRD v4 L4 do not list it, and the catalog is English only at launch (N8).
- How is the quantity owned shown? → The row takes it as an input from the page; with none (a guest, or none owned) it shows nothing.
- Where is the rarity "None" hidden? → One shared helper, used by the tile, row, search results, set page grid and card page.
- How is it tested? → Vitest static markup tests of tile and row (values, dash, stale mark, placeholder, no "None", up and down markers) and of the values the add button sends; browser coverage comes with SCRUM-137.

### Notes
- `RowPrice` carries neither the variant id nor the last checked date; the tile and row need both as input (for the add and the stale mark).
- `describeRowPrice` gives a VND amount without the "converted values" note that search shows above its list; pages that use the tile (SCRUM-137 onwards) need that note.
- The older story H-04 (add from search with an "Adding to" selector, SCRUM-33 in the Jira archive) is not among the current tickets found; this ticket builds neither the selector nor an add button in search results.

### Owner answers
(Left for the owner. Keep whatever is written here.)
