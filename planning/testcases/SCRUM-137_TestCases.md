# SCRUM-137: Explore: all cards with filters, sort, pages and grid or list - Test Cases

- **Source:** specs/SCRUM-137-explore/spec.md
- **Generated:** 2026-12-23
- **Total:** 5 test cases (P1: 2, P2: 3, P3: 0)
- **Labels:** automation: 4, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Filter the cards by set | P1 | AC-3, AC-1 | automation |
| TC-002 | Change page | P1 | AC-3, AC-1 | automation |
| TC-003 | Switch to the list | P2 | AC-1 | automation |
| TC-004 | Add from Explore | P2 | AC-1 | automation |
| TC-005 | Phone and speed | P2 | AC-2 | none |

## Test cases

### TC-001: Filter the cards by set

- **Priority:** P1
- **Labels:** automation
- **Label reason:** browser-visible behaviour with fixed data.
- **Source:** AC-3, AC-1
- **Objective:** Verify: filter the cards by set.
- **Preconditions:** Seeded sets with 25 or more cards.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open /explore, choose the set and apply | A seeded set | The result count matches the set and its cards show. |

**Expected Result (overall):** The result count matches the set and its cards show.

---

### TC-002: Change page

- **Priority:** P1
- **Labels:** automation
- **Label reason:** browser-visible behaviour with fixed data.
- **Source:** AC-3, AC-1
- **Objective:** Verify: change page.
- **Preconditions:** A filter with 25 or more results.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Press Next | N/A | Page 2 of 2 shows with the same filter. |

**Expected Result (overall):** Page 2 of 2 shows with the same filter.

---

### TC-003: Switch to the list

- **Priority:** P2
- **Labels:** automation
- **Label reason:** browser-visible behaviour with fixed data.
- **Source:** AC-1
- **Objective:** Verify: switch to the list.
- **Preconditions:** Explore with results.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Press List | N/A | The same cards show as rows. |

**Expected Result (overall):** The same cards show as rows.

---

### TC-004: Add from Explore

- **Priority:** P2
- **Labels:** automation
- **Label reason:** browser-visible behaviour with fixed data.
- **Source:** AC-1
- **Objective:** Verify: add from explore.
- **Preconditions:** A signed-in verified collector.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Press + on a card | N/A | The tile says one copy was added to Main. |
| 2 | Filter by Owned | N/A | The card is listed. |

**Expected Result (overall):** The card is listed.

---

### TC-005: Phone and speed

- **Priority:** P2
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-2
- **Objective:** Verify: phone and speed.
- **Preconditions:** The seeded catalog of 20,000 cards.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Explore at 360px and sort by price | N/A | No sideways scroll; results within 1 second. |

**Expected Result (overall):** No sideways scroll; results within 1 second.

---

## Not covered or unclear

- None
