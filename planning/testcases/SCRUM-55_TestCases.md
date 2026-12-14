# SCRUM-55: Tidy the SCRUM-24 card page Playwright tests - Test Cases

- **Source:** specs/SCRUM-55-tidy-card-page-playwright-tests/spec.md (Jira: https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-55)
- **Generated:** 2026-12-14
- **Total:** 8 test cases (P1: 2, P2: 2, P3: 4)
- **Labels:** automation: 0, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | TC-006 invalid-address checks run without seed variables | P1 | US1 scenario 1 | none |
| TC-002 | TC-006 all three checks run and pass with seed variables | P1 | US1 scenario 2 | none |
| TC-003 | TC-004 Prices section has the placeholder and no price figures | P2 | US2 scenario 1 | none |
| TC-004 | TC-004 digit check is limited to the Prices section | P2 | US2 scenario 2 | none |
| TC-005 | TC-005 comment states a dash is allowed, test asserts omission | P3 | US3 scenario 1 | none |
| TC-006 | e2e guide has the browse-seed line | P3 | US3 scenario 2 | none |
| TC-007 | Split TC-006 keeps its case name | P3 | Edge case: traceability | none |
| TC-008 | Seeded data is still removed after each test | P3 | Edge case: cleanup | none |

## Test cases

### TC-001: TC-006 invalid-address checks run without seed variables

- **Priority:** P1 (the only change that adds coverage that is lost today)
- **Labels:** none
- **Label reason:** automation: the case checks how the test suite behaves when run without environment variables, not a user action in the browser. regression: one-off check of this change.
- **Source:** User Story 1, scenario 1 (no seed variables: `/cards/abc` and `/cards/0` run and pass, unknown-id check skipped)
- **Objective:** Confirm the two invalid-address checks no longer depend on the database.
- **Preconditions:** `E2E_SUPABASE_URL` and `E2E_SUPABASE_SERVICE_ROLE_KEY` are not set.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the TC-006 spec | N/A | The run finishes |
| 2 | Read the result for the `/cards/abc` check | `/cards/abc` | It ran and passed |
| 3 | Read the result for the `/cards/0` check | `/cards/0` | It ran and passed |
| 4 | Read the result for the unknown-id check | N/A | It is reported as skipped |

**Expected Result (overall):** Two checks pass, the unknown-id check is skipped.

---

### TC-002: TC-006 all three checks run and pass with seed variables

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: checks a test run result, not a browser flow. regression: one-off check of this change.
- **Source:** User Story 1, scenario 2
- **Objective:** Confirm nothing is lost when the database is available.
- **Preconditions:** Both seed variables are set and the app and database are running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the TC-006 spec | N/A | The run finishes |
| 2 | Read the results | N/A | All three checks ran and passed, none skipped |

**Expected Result (overall):** All three checks pass.

---

### TC-003: TC-004 Prices section has the placeholder and no price figures

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: the case verifies the content of a test file and its run, not new browser behaviour (the browser check already is TC-004 of SCRUM-24). regression: covered by the existing card-detail regression spec.
- **Source:** User Story 2, scenario 1
- **Objective:** Confirm the TC-004 test rejects `$`, `USD`, `VND` and digits in the Prices section.
- **Preconditions:** Seed variables set; a seeded card exists.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the TC-004 test | N/A | It asserts the "Prices coming soon" placeholder and no `$`, no `USD`, no `VND` and no digit in the Prices section |
| 2 | Run the card page regression spec | N/A | TC-004 passes |

**Expected Result (overall):** TC-004 passes on the placeholder page and its assertions cover all four figure kinds.

---

### TC-004: TC-004 digit check is limited to the Prices section

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: checks how a test is written. regression: one-off check of this change.
- **Source:** User Story 2, scenario 2
- **Objective:** Confirm digits elsewhere on the page (card number, set name) do not fail TC-004.
- **Preconditions:** Seed variables set; the seeded card has number "4" and a set name with digits.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the digit assertion in TC-004 | N/A | It is scoped to the Prices section, not the whole page |
| 2 | Run the card page regression spec | N/A | TC-004 passes although the card number is on the page |

**Expected Result (overall):** TC-004 passes; only the Prices section is checked for digits.

---

### TC-005: TC-005 comment states a dash is allowed, test asserts omission

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: reads a code comment. regression: documentation only.
- **Source:** User Story 3, scenario 1
- **Objective:** Confirm the omission-only choice is documented.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the TC-005 spec | N/A | A comment says the case allows "omitted or a dash" |
| 2 | Read the assertions | N/A | They check that Number and Rarity are omitted only |

**Expected Result (overall):** The comment and the assertions match the agreed decision.

---

### TC-006: e2e guide has the browse-seed line

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: documentation check. regression: documentation only.
- **Source:** User Story 3, scenario 2
- **Objective:** Confirm the guide mentions the shared helper.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `e2e/web/CLAUDE.md` | N/A | One added line says the card page tests reuse `helpers/browse-seed.ts` with `variants` and `ids` |

**Expected Result (overall):** The line is present, once.

---

### TC-007: Split TC-006 keeps its case name

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: checks test titles. regression: one-off check of this change.
- **Source:** Edge case: a test must not lose its case name or traceability when split
- **Objective:** Confirm both TC-006 tests carry the `SCRUM-24 TC-006` name.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | List the tests in the TC-006 spec | N/A | Both titles start with `SCRUM-24 TC-006` |

**Expected Result (overall):** Traceability to the case is kept.

---

### TC-008: Seeded data is still removed after each test

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs database inspection after a run. regression: one-off check of this change.
- **Source:** Edge case: seeded data is still removed after each test that creates it
- **Objective:** Confirm the edited tests leave no seeded rows behind.
- **Preconditions:** Seed variables set; a local or test database.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the card page specs (TC-004, TC-005, TC-006) | N/A | All pass |
| 2 | Look for sets named `E2E <tag> ...` in the database | N/A | None remain |

**Expected Result (overall):** No seeded data is left.

---

## Not covered or unclear

- None. All cases check the test suite itself, so none is labelled `automation` or `regression`; Playwright implementation will be skipped for this ticket (the browser behaviour is already covered by the SCRUM-24 specs being edited).
