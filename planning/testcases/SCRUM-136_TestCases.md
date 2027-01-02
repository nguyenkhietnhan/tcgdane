# SCRUM-136: Card tile and list row with price, change and add button - Test Cases

- **Source:** specs/SCRUM-136-card-tile/spec.md
- **Generated:** 2026-12-23
- **Total:** 4 test cases (P1: 2, P2: 2, P3: 0)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Tile and row show the card | P1 | AC-1 | none |
| TC-002 | Add from a tile | P1 | AC-1 | none |
| TC-003 | Missing data | P2 | AC-2 | none |
| TC-004 | Stale price | P2 | AC-4 | none |

## Test cases

### TC-001: Tile and row show the card

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-1
- **Objective:** Verify: tile and row show the card.
- **Preconditions:** Explore (SCRUM-137).

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Compare a card in grid and list | N/A | Same facts and price; the row adds the quantity owned. |

**Expected Result (overall):** Same facts and price; the row adds the quantity owned.

---

### TC-002: Add from a tile

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-1
- **Objective:** Verify: add from a tile.
- **Preconditions:** A verified collector.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Press + on a card | N/A | The tile says one copy was added to Main. |

**Expected Result (overall):** The tile says one copy was added to Main.

---

### TC-003: Missing data

- **Priority:** P2
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-2
- **Objective:** Verify: missing data.
- **Preconditions:** A card with no image, price or rarity.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Look at its tile | N/A | Placeholder and dash; no None. |

**Expected Result (overall):** Placeholder and dash; no None.

---

### TC-004: Stale price

- **Priority:** P2
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-4
- **Objective:** Verify: stale price.
- **Preconditions:** A price older than 48 hours.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Look at its tile | N/A | It is marked Stale. |

**Expected Result (overall):** It is marked Stale.

---

## Not covered or unclear

- None
