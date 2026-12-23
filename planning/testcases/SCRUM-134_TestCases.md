# SCRUM-134: Tailwind, design tokens and base components - Test Cases

- **Source:** specs/SCRUM-134-tailwind-design-tokens/spec.md
- **Generated:** 2026-12-23
- **Total:** 3 test cases (P1: 2, P2: 1, P3: 0)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Pages use the new font and colours | P1 | AC-1 | none |
| TC-002 | Base components match the reference | P2 | AC-2 | none |
| TC-003 | Checks pass | P1 | AC-3 | none |

## Test cases

### TC-001: Pages use the new font and colours

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-1
- **Objective:** Verify: pages use the new font and colours.
- **Preconditions:** The app is running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the home, Explore, Sets and sign-in pages at 1440px and 360px | N/A | Inter and the reference colours are used; nothing overlaps or is cut off. |

**Expected Result (overall):** Inter and the reference colours are used; nothing overlaps or is cut off.

---

### TC-002: Base components match the reference

- **Priority:** P2
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-2
- **Objective:** Verify: base components match the reference.
- **Preconditions:** A page using the components.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Look at each component | N/A | Sizes, radii and colours follow the reference. |

**Expected Result (overall):** Sizes, radii and colours follow the reference.

---

### TC-003: Checks pass

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-3
- **Objective:** Verify: checks pass.
- **Preconditions:** The branch of SCRUM-134.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run lint, type check and tests | N/A | All pass. |

**Expected Result (overall):** All pass.

---

## Not covered or unclear

- None
