# SCRUM-132: CI database job and Playwright on plain Postgres - Test Cases

- **Source:** specs/SCRUM-132-ci-plain-postgres/spec.md
- **Generated:** 2026-12-23
- **Total:** 5 test cases (P1: 3, P2: 1, P3: 1)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Database job runs on PostgreSQL 16 | P1 | AC-1 | none |
| TC-002 | Browser job runs on PostgreSQL and the mail inbox | P1 | AC-2 | none |
| TC-003 | Regression workflow runs on the new services | P1 | AC-3 | none |
| TC-004 | Local browser run leaves developer data unchanged | P2 | US-2 | none |
| TC-005 | A failed run does not break the next one | P3 | Edge case: interrupted run | none |

## Test cases

### TC-001: Database job runs on PostgreSQL 16

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks CI or a command line, not a browser page; regression: one-off check of this change.
- **Source:** AC-1
- **Objective:** Verify: database job runs on postgresql 16.
- **Preconditions:** The branch of SCRUM-132.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open a pull request | Database job | The job builds an empty database from db/migrations and pgTAP, the race check and the ownership tests pass; no Supabase starts. |

**Expected Result (overall):** The job builds an empty database from db/migrations and pgTAP, the race check and the ownership tests pass; no Supabase starts.

---

### TC-002: Browser job runs on PostgreSQL and the mail inbox

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks CI or a command line, not a browser page; regression: one-off check of this change.
- **Source:** AC-2
- **Objective:** Verify: browser job runs on postgresql and the mail inbox.
- **Preconditions:** The branch of SCRUM-132.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the CI workflow by hand on the branch | e2e-web job | Every browser test passes, none skipped for a missing Supabase. |

**Expected Result (overall):** Every browser test passes, none skipped for a missing Supabase.

---

### TC-003: Regression workflow runs on the new services

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks CI or a command line, not a browser page; regression: one-off check of this change.
- **Source:** AC-3
- **Objective:** Verify: regression workflow runs on the new services.
- **Preconditions:** The branch of SCRUM-132.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the Regression workflow | Regression job | The regression suite passes and no Supabase starts. |

**Expected Result (overall):** The regression suite passes and no Supabase starts.

---

### TC-004: Local browser run leaves developer data unchanged

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks CI or a command line, not a browser page; regression: one-off check of this change.
- **Source:** US-2
- **Objective:** Verify: local browser run leaves developer data unchanged.
- **Preconditions:** The branch of SCRUM-132.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Count rows in the local database, run npm run e2e, count again | Row counts | The counts are the same and the throwaway database is gone. |

**Expected Result (overall):** The counts are the same and the throwaway database is gone.

---

### TC-005: A failed run does not break the next one

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks CI or a command line, not a browser page; regression: one-off check of this change.
- **Source:** Edge case: interrupted run
- **Objective:** Verify: a failed run does not break the next one.
- **Preconditions:** The branch of SCRUM-132.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Interrupt a browser test run, then start another | N/A | The second run creates a fresh database and passes. |

**Expected Result (overall):** The second run creates a fresh database and passes.

---

## Not covered or unclear

- None
