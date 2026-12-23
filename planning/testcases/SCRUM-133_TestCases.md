# SCRUM-133: Docs for the new stack - Test Cases

- **Source:** specs/SCRUM-133-update-docs-new-stack/spec.md
- **Generated:** 2026-12-23
- **Total:** 2 test cases (P1: 2, P2: 0, P3: 0)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Documents name the stack the code uses | P1 | AC-1 | none |
| TC-002 | The variable list matches the code | P1 | AC-2 | none |

## Test cases

### TC-001: Documents name the stack the code uses

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-1
- **Objective:** Verify: documents name the stack the code uses.
- **Preconditions:** The branch of SCRUM-133.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the four documents | N/A | They describe PostgreSQL, Better Auth, the local inbox and the storage adapter; Supabase appears only as the fallback. |

**Expected Result (overall):** They describe PostgreSQL, Better Auth, the local inbox and the storage adapter; Supabase appears only as the fallback.

---

### TC-002: The variable list matches the code

- **Priority:** P1
- **Labels:** none
- **Label reason:** checks files, a command or a look, not a fixed browser outcome.
- **Source:** AC-2
- **Objective:** Verify: the variable list matches the code.
- **Preconditions:** The branch of SCRUM-133.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Compare .env.example with the process.env reads | N/A | No settable variable is missing and none is stale. |

**Expected Result (overall):** No settable variable is missing and none is stale.

---

## Not covered or unclear

- None
