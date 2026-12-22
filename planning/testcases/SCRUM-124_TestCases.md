# SCRUM-124: Catalog, search and rate reads on PostgreSQL (D-02a) - Test Cases

- **Source:** specs/SCRUM-124-db-catalog-reads/spec.md
- **Generated:** 2026-12-23
- **Total:** 11 test cases (P1: 5, P2: 4, P3: 2)
- **Labels:** automation: 6, regression: 0

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | Set list and a set's cards come from the local database | P1 | AC: US1-1, FR-002 | automation |
| TC-002 | A card shows variants, prices, stale badge and chart as before | P1 | AC: US1-1 | automation |
| TC-003 | Search returns cards with prices | P1 | AC: US1-1 | automation |
| TC-004 | A signed-in collector sees no add form, only the unavailable message | P1 | AC: US2-1, FR-005 | none |
| TC-005 | A signed-out visitor still gets the sign-in prompt on a card | P1 | AC: US2-2 | automation |
| TC-006 | VND amounts use today's rate, else the nearest | P2 | AC: US1-2 | automation |
| TC-007 | Unknown set or card shows not found; empty catalog shows the empty state | P2 | AC: US1-3 | automation |
| TC-008 | An unreachable database gives the error state and a search retry | P2 | AC: US1-4 | none |
| TC-009 | Speed check: p95 under 500 ms on about 20,000 cards | P2 | AC: US3-1, SC-001 | none |
| TC-010 | The build succeeds without a database and bakes in no data | P3 | Edge case: build | none |
| TC-011 | The test-data script writes only to this computer and adds nothing twice | P3 | Edge case: seed | none |

## Test cases

### TC-001: Set list and a set's cards come from the local database

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: visible in the browser; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US1-1, FR-002
- **Objective:** Verify that: Set list and a set's cards come from the local database.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | Set list and a set's cards come from the local database |

**Expected Result (overall):** Set list and a set's cards come from the local database.

### TC-002: A card shows variants, prices, stale badge and chart as before

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: visible in the browser; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US1-1
- **Objective:** Verify that: A card shows variants, prices, stale badge and chart as before.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | A card shows variants, prices, stale badge and chart as before |

**Expected Result (overall):** A card shows variants, prices, stale badge and chart as before.

### TC-003: Search returns cards with prices

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: visible in the browser; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US1-1
- **Objective:** Verify that: Search returns cards with prices.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | Search returns cards with prices |

**Expected Result (overall):** Search returns cards with prices.

### TC-004: A signed-in collector sees no add form, only the unavailable message

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a command, a stopped service or a sign-in the browser suite cannot set up yet; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US2-1, FR-005
- **Objective:** Verify that: A signed-in collector sees no add form, only the unavailable message.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | A signed-in collector sees no add form, only the unavailable message |

**Expected Result (overall):** A signed-in collector sees no add form, only the unavailable message.

### TC-005: A signed-out visitor still gets the sign-in prompt on a card

- **Priority:** P1
- **Labels:** automation
- **Label reason:** automation: visible in the browser; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US2-2
- **Objective:** Verify that: A signed-out visitor still gets the sign-in prompt on a card.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | A signed-out visitor still gets the sign-in prompt on a card |

**Expected Result (overall):** A signed-out visitor still gets the sign-in prompt on a card.

### TC-006: VND amounts use today's rate, else the nearest

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US1-2
- **Objective:** Verify that: VND amounts use today's rate, else the nearest.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | VND amounts use today's rate, else the nearest |

**Expected Result (overall):** VND amounts use today's rate, else the nearest.

### TC-007: Unknown set or card shows not found; empty catalog shows the empty state

- **Priority:** P2
- **Labels:** automation
- **Label reason:** automation: visible in the browser; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US1-3
- **Objective:** Verify that: Unknown set or card shows not found; empty catalog shows the empty state.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | Unknown set or card shows not found; empty catalog shows the empty state |

**Expected Result (overall):** Unknown set or card shows not found; empty catalog shows the empty state.

### TC-008: An unreachable database gives the error state and a search retry

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command, a stopped service or a sign-in the browser suite cannot set up yet; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US1-4
- **Objective:** Verify that: An unreachable database gives the error state and a search retry.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | An unreachable database gives the error state and a search retry |

**Expected Result (overall):** An unreachable database gives the error state and a search retry.

### TC-009: Speed check: p95 under 500 ms on about 20,000 cards

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: needs a command, a stopped service or a sign-in the browser suite cannot set up yet; regression: left to T-01, which moves the browser suite to the local database
- **Source:** AC: US3-1, SC-001
- **Objective:** Verify that: Speed check: p95 under 500 ms on about 20,000 cards.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | Speed check: p95 under 500 ms on about 20,000 cards |

**Expected Result (overall):** Speed check: p95 under 500 ms on about 20,000 cards.

### TC-010: The build succeeds without a database and bakes in no data

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a command, a stopped service or a sign-in the browser suite cannot set up yet; regression: left to T-01, which moves the browser suite to the local database
- **Source:** Edge case: build
- **Objective:** Verify that: The build succeeds without a database and bakes in no data.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | The build succeeds without a database and bakes in no data |

**Expected Result (overall):** The build succeeds without a database and bakes in no data.

### TC-011: The test-data script writes only to this computer and adds nothing twice

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: needs a command, a stopped service or a sign-in the browser suite cannot set up yet; regression: left to T-01, which moves the browser suite to the local database
- **Source:** Edge case: seed
- **Objective:** Verify that: The test-data script writes only to this computer and adds nothing twice.
- **Preconditions:** Local database filled with `npm run db:seed`; app running.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Do what the title describes | N/A | The test-data script writes only to this computer and adds nothing twice |

**Expected Result (overall):** The test-data script writes only to this computer and adds nothing twice.

---

## Not covered or unclear

- FR-011 (documentation): checked in code review.
