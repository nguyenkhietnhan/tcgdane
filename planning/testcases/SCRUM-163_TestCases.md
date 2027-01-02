# SCRUM-163: Remove a card image or set logo on a takedown request - Test Cases

- **Source:** specs/SCRUM-163-remove-card-image-takedown/spec.md
- **Generated:** 2026-12-30
- **Total:** 12 test cases (P1: 3, P2: 6, P3: 3)
- **Labels:** automation: 0, regression: 3

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Remove a copied card image | P1 | US1-1 / FR-001, FR-004 | regression |
| TC-002 | A removed picture does not come back | P1 | US1-3 / FR-002 | regression |
| TC-003 | Remove a set logo only | P1 | US1-2 / FR-001 | regression |
| TC-004 | The command names the address to purge | P2 | US1-4 / FR-006 | none |
| TC-005 | Shared file removes every user of it | P2 | Edge case: shared file / FR-003 | none |
| TC-006 | Database first, delete retried | P2 | Edge case: file cannot be deleted / FR-004 | none |
| TC-007 | Refuses a remote database with local storage | P2 | FR-005 | none |
| TC-008 | Restore brings the picture back | P2 | US2-1 / FR-007 | none |
| TC-009 | The steps are written down | P2 | FR-008 | none |
| TC-010 | Card with no copy yet | P3 | Edge case: no copy yet | none |
| TC-011 | File already gone | P3 | Edge case: file already gone | none |
| TC-012 | Unknown target | P3 | Edge case: unknown card or set | none |

## Test cases

### TC-001: Remove a copied card image

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: needs a command line, so not a browser test; regression: main promise of the takedown page
- **Regression folder:** regression/images
- **Source:** US1-1 / FR-001, FR-004
- **Objective:** Remove a copied card image.
- **Preconditions:** A card with a copied image

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal for that card, then open its card page | Card ID | The placeholder shows; the stored file does not exist |

**Expected Result (overall):** The placeholder shows; the stored file does not exist.

### TC-002: A removed picture does not come back

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: needs a command line, so not a browser test; regression: main promise of the takedown page
- **Regression folder:** regression/images
- **Source:** US1-3 / FR-002
- **Objective:** A removed picture does not come back.
- **Preconditions:** A removed card image and set logo

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the image copy and a catalog import, then check the page and storage | N/A | Neither picture is recorded or stored again |

**Expected Result (overall):** Neither picture is recorded or stored again.

### TC-003: Remove a set logo only

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: needs a command line, so not a browser test; regression: main promise of the takedown page
- **Regression folder:** regression/images
- **Source:** US1-2 / FR-001
- **Objective:** Remove a set logo only.
- **Preconditions:** A set with a copied logo and card images

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal for that set, then open the set list and set page | Set code | The text label shows instead of the logo; card images stay |

**Expected Result (overall):** The text label shows instead of the logo; card images stay.

### TC-004: The command names the address to purge

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** US1-4 / FR-006
- **Objective:** The command names the address to purge.
- **Preconditions:** Storage is R2

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal for a copied card image | Card ID | The public address of the file is printed with the instruction to purge it |

**Expected Result (overall):** The public address of the file is printed with the instruction to purge it.

### TC-005: Shared file removes every user of it

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** Edge case: shared file / FR-003
- **Objective:** Shared file removes every user of it.
- **Preconditions:** Two cards use the same stored file

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal for one of them | Card ID | Both cards are cleared and listed |

**Expected Result (overall):** Both cards are cleared and listed.

### TC-006: Database first, delete retried

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** Edge case: file cannot be deleted / FR-004
- **Objective:** Database first, delete retried.
- **Preconditions:** Storage refuses the delete

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal, restore storage access, run it again | Card ID | The first run fails with a failure status and the pages show the placeholder; the second deletes the file |

**Expected Result (overall):** The first run fails with a failure status and the pages show the placeholder; the second deletes the file.

### TC-007: Refuses a remote database with local storage

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** FR-005
- **Objective:** Refuses a remote database with local storage.
- **Preconditions:** Database address on another computer, storage mode local

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal | Card ID | The command prints host and mode, refuses, and changes nothing |

**Expected Result (overall):** The command prints host and mode, refuses, and changes nothing.

### TC-008: Restore brings the picture back

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** US2-1 / FR-007
- **Objective:** Restore brings the picture back.
- **Preconditions:** A removed card image

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Restore it, then run the image copy | Card ID | The image shows again |

**Expected Result (overall):** The image shows again.

### TC-009: The steps are written down

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** FR-008
- **Objective:** The steps are written down.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read planning/takedown-steps.md | N/A | Command, CDN purge, browser copies and the old app are covered |

**Expected Result (overall):** Command, CDN purge, browser copies and the old app are covered.

### TC-010: Card with no copy yet

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** Edge case: no copy yet
- **Objective:** Card with no copy yet.
- **Preconditions:** A card with a source picture and no copy

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal, then the image copy | Card ID | The picture is never copied |

**Expected Result (overall):** The picture is never copied.

### TC-011: File already gone

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** Edge case: file already gone
- **Objective:** File already gone.
- **Preconditions:** The stored file was deleted by hand

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal | Card ID | It succeeds |

**Expected Result (overall):** It succeeds.

### TC-012: Unknown target

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a command line, so not a browser test; regression: one-off or edge behaviour covered by unit tests
- **Source:** Edge case: unknown card or set
- **Objective:** Unknown target.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the removal for a card or set that does not exist | 99999999 | A message; nothing changes |

**Expected Result (overall):** A message; nothing changes.

---

## Not covered or unclear

- "Visitors gain no new ability to change anything" (FR-009) is checked by the database tests, not a manual case.
