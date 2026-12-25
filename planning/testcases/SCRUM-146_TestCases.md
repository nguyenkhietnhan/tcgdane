# SCRUM-146: Run TCG Dane on the host - Test Cases

- **Source:** specs/SCRUM-146-deploy-to-host/spec.md
- **Generated:** 2026-12-25
- **Total:** 13 test cases (P1: 4, P2: 7, P3: 2)
- **Labels:** automation: 0, regression: 8

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | A run with the right secret is accepted and updates prices then rates | P1 | AC: US1-1 | regression |
| TC-002 | A request without the right secret runs nothing | P1 | AC: US1-4 | regression |
| TC-003 | A connection without verified encryption stays refused except to the named host | P1 | Edge case: other remote database | regression |
| TC-004 | Pages and sign-in work at the host address | P1 | AC: US2-2 | none |
| TC-005 | Without a configured secret the address is absent | P2 | AC: US1-5 | regression |
| TC-006 | A second request starts no second run | P2 | AC: US1-2 | regression |
| TC-007 | The state reports success or failure of each part without connection details | P2 | AC: US1-3 | regression |
| TC-008 | The scheduled check fails on a failed or lost result | P2 | AC: US1-6 | none |
| TC-009 | Data load replaces the catalog and copies no account | P2 | AC: US2-1 | none |
| TC-010 | A restored host backup has the same rows | P2 | AC: US2-3 | none |
| TC-011 | The web app folder alone installs locked versions and builds | P2 | AC: US3-1 | none |
| TC-012 | A stale lock file fails the tests | P3 | AC: US3-2 | regression |
| TC-013 | Failed prices do not stop the rates | P3 | Edge case: prices fail | regression |

## Test cases

### TC-001: A run with the right secret is accepted and updates prices then rates

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** AC: US1-1
- **Objective:** A protected request starts both updates.
- **Preconditions:** App running with a trigger secret and a job database.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for a run with the secret | N/A | Accepted before the work finishes |
| 2 | Ask for the state after the run | N/A | Prices and rates are reported; saved prices carry their source |

**Expected Result (overall):** A protected request starts both updates.

### TC-002: A request without the right secret runs nothing

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** AC: US1-4
- **Objective:** Outsiders cannot start or read the job.
- **Preconditions:** A secret is configured.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a request with no secret | N/A | Refused; nothing about the job is shown |
| 2 | Send a request with a wrong secret | 32 other characters | Refused; no run starts |

**Expected Result (overall):** Outsiders cannot start or read the job.

### TC-003: A connection without verified encryption stays refused except to the named host

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** Edge case: other remote database
- **Objective:** The encryption rule is relaxed for one host only.
- **Preconditions:** The allowed-host setting names one host.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a run with the job database on the named host, without TLS | N/A | The connection is attempted |
| 2 | Start a run with another remote host, without TLS | N/A | The run fails and nothing is connected |

**Expected Result (overall):** The encryption rule is relaxed for one host only.

### TC-004: Pages and sign-in work at the host address

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: no, a deploy-time check
- **Source:** AC: US2-2
- **Objective:** The deployed app works.
- **Preconditions:** Deploy steps done.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open home, sets and explore | N/A | Each shows data |
| 2 | Sign up, verify and sign in | Mail account owner's address | Signed in at the host address |

**Expected Result (overall):** The deployed app works.

### TC-005: Without a configured secret the address is absent

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** AC: US1-5
- **Objective:** The route is off by default.
- **Preconditions:** No secret, or one shorter than 32 characters.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a request | Any secret | Answered as a missing page |

**Expected Result (overall):** The route is off by default.

### TC-006: A second request starts no second run

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** AC: US1-2
- **Objective:** One run at a time.
- **Preconditions:** A run is going.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for another run | N/A | Refused as already running |

**Expected Result (overall):** One run at a time.

### TC-007: The state reports success or failure of each part without connection details

- **Priority:** P2
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** AC: US1-3
- **Objective:** The result is visible and safe.
- **Preconditions:** A finished run.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for the state | N/A | Each part succeeded or failed; no address, login or secret |

**Expected Result (overall):** The result is visible and safe.

### TC-008: The scheduled check fails on a failed or lost result

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: no, a deploy-time check
- **Source:** AC: US1-6
- **Objective:** Failures are visible to the owner.
- **Preconditions:** Workflow with its two repository secrets.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the workflow while the run fails or the state is lost | N/A | The workflow run is red |

**Expected Result (overall):** Failures are visible to the owner.

### TC-009: Data load replaces the catalog and copies no account

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: no, a deploy-time check
- **Source:** AC: US2-1
- **Objective:** The load is safe on a used database.
- **Preconditions:** Host database with old rows and a test account.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Follow the data load steps | N/A | Catalog, prices and rates match the local ones; no local account or collection appears |

**Expected Result (overall):** The load is safe on a used database.

### TC-010: A restored host backup has the same rows

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: no, a deploy-time check
- **Source:** AC: US2-3
- **Objective:** The backup is usable.
- **Preconditions:** Row counts noted.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Restore a host backup | N/A | Row counts match |

**Expected Result (overall):** The backup is usable.

### TC-011: The web app folder alone installs locked versions and builds

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: no, a deploy-time check
- **Source:** AC: US3-1
- **Objective:** The host installs what was tested.
- **Preconditions:** A copy of the web app folder only.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Install from the lock file and build | N/A | Both succeed |

**Expected Result (overall):** The host installs what was tested.

### TC-012: A stale lock file fails the tests

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** AC: US3-2
- **Objective:** The lock file cannot fall behind.
- **Preconditions:** A dependency changed without updating the lock file.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the unit tests | N/A | A test fails |

**Expected Result (overall):** The lock file cannot fall behind.

### TC-013: Failed prices do not stop the rates

- **Priority:** P3
- **Labels:** regression
- **Label reason:** automation: no, needs a request header, database, host or command line, not a browser; regression: yes, a rule other changes could break
- **Regression folder:** regression/jobs
- **Source:** Edge case: prices fail
- **Objective:** The two parts are independent.
- **Preconditions:** The price source fails.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Ask for a run, then its state | N/A | Prices failed, rates succeeded, run failed overall |

**Expected Result (overall):** The two parts are independent.

---

## Not covered or unclear

- SC-001 (a week of fresh prices) and whether a full run finishes on the host: only observable over time on the host.
