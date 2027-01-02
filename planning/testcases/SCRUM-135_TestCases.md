# SCRUM-135: App shell: sidebar, breadcrumb, header search, currency and account menus - Test Cases

- **Source:** specs/SCRUM-135-app-shell/spec.md
- **Generated:** 2026-12-23
- **Total:** 4 test cases (P1: 3, P2: 1, P3: 0)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Desktop shell | P1 | AC-1 | none |
| TC-002 | Phone shell | P1 | AC-2 | none |
| TC-003 | Layout bugs stay fixed | P2 | AC-3 | none |
| TC-004 | Browser tests pass | P1 | AC-4 | none |

## Test cases

### TC-001: Desktop shell

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-1
- **Objective:** Verify: desktop shell.
- **Preconditions:** The app is running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Sets at 1440px | N/A | Sidebar with four sections, breadcrumb, search, currency and account; no Menu button. |

**Expected Result (overall):** Sidebar with four sections, breadcrumb, search, currency and account; no Menu button.

---

### TC-002: Phone shell

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-2
- **Objective:** Verify: phone shell.
- **Preconditions:** The app is running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Sets at 360px | N/A | Bottom bar with four sections and a Menu button. |
| 2 | Press Menu | N/A | Search, currency and account show. |
| 3 | Press Explore in the bar | N/A | Explore opens and the menu is closed. |

**Expected Result (overall):** Explore opens and the menu is closed.

---

### TC-003: Layout bugs stay fixed

- **Priority:** P2
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-3
- **Objective:** Verify: layout bugs stay fixed.
- **Preconditions:** A signed-out visitor.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Portfolio | N/A | The Sign in button overlaps nothing. |
| 2 | Search for a card at 1440px and 360px | A card name | The results stay inside the window. |

**Expected Result (overall):** The results stay inside the window.

---

### TC-004: Browser tests pass

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-4
- **Objective:** Verify: browser tests pass.
- **Preconditions:** The branch of SCRUM-135.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the Playwright suite | N/A | All tests pass. |

**Expected Result (overall):** All tests pass.

---

## Not covered or unclear

- None
