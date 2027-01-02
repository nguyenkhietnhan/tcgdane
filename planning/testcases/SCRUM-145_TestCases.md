# SCRUM-145: Trial host, answers to Q1-Q6 and a dry run - Test Cases

- **Source:** specs/SCRUM-145-trial-host-dry-run/spec.md
- **Generated:** 2026-12-24
- **Total:** 8 test cases (P1: 4, P2: 3, P3: 1)
- **Labels:** automation: 0, regression: 1

## Summary

| ID | Title | Priority | Source | Labels |
|---|---|---|---|---|
| TC-001 | The step list deploys `dev` with catalog data only | P1 | US1 scenario 1, FR-001 | none |
| TC-002 | The step list keeps development passwords and collector rows off the host | P1 | US1 scenario 2, FR-002 | none |
| TC-003 | A configured mail service receives an authenticated, encrypted send | P1 | US2 scenario 1, FR-003, FR-004 | none |
| TC-004 | Local sign-up mail works with no new setting | P1 | US2 scenario 2, FR-005 | regression |
| TC-005 | Incomplete or unencrypted mail settings send nothing | P2 | US2 scenarios 3-4, FR-004 | none |
| TC-006 | Q1-Q6 and the decisions are written down honestly | P2 | US3, FR-007, FR-008 | none |
| TC-007 | The owner can report back every unknown | P2 | US1 scenario 3 | none |
| TC-008 | New setting names are in the example file without values | P3 | FR-006 | none |

## Test cases

### TC-001: The step list deploys `dev` with catalog data only

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs the hosting dashboard; regression: one-off.
- **Source:** US1 scenario 1, FR-001
- **Objective:** The owner can create the test website and database from the list alone.
- **Preconditions:** The bought host plan; the step list.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Follow the list to create the website and database | Branch `dev` | The website builds from `dev` |
| 2 | Follow the list to load the data | N/A | Schema and catalog, price and FX rows are present; no collector rows |

**Expected Result (overall):** The test website runs on catalog data only.

### TC-002: The step list keeps development passwords and collector rows off the host

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: a document check; regression: one-off.
- **Source:** US1 scenario 2, FR-002
- **Objective:** No step is unsafe.
- **Preconditions:** The step list.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read every database step | N/A | The local roles file is never loaded; logins get new random passwords |
| 2 | Read the outside-access steps | N/A | Access is limited to the owner's address and switched off after restoring |
| 3 | Search the list for secrets | N/A | None |

**Expected Result (overall):** Following the list puts no development password or collector data on the host.

### TC-003: A configured mail service receives an authenticated, encrypted send

- **Priority:** P1
- **Labels:** none
- **Label reason:** automation: needs a mail service, not a browser result; regression: covered by unit tests.
- **Source:** US2 scenario 1, FR-003, FR-004
- **Objective:** The app signs in to the mail service over an encrypted connection.
- **Preconditions:** Mail user, password and sender set.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a sign-in mail | Port 465 | Encrypted from the start, authenticated, from the set sender |
| 2 | Send a sign-in mail | Port 587 | Encryption is required before authenticating |

**Expected Result (overall):** Mail leaves only encrypted and authenticated.

### TC-004: Local sign-up mail works with no new setting

- **Priority:** P1
- **Labels:** regression
- **Label reason:** automation: needs the mailbox to check; the existing sign-up browser tests already cover it, so no new spec. regression: sign-up must not break.
- **Regression folder:** regression/sign-up
- **Source:** US2 scenario 2, FR-005
- **Objective:** Local mail is unchanged.
- **Preconditions:** Only the local inbox settings.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Sign up | An `example.com` address | A verification mail reaches the local inbox from the local sender |

**Expected Result (overall):** Local sign-up works as before.

### TC-005: Incomplete or unencrypted mail settings send nothing

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: configuration errors are not visible in the browser; regression: covered by unit tests.
- **Source:** US2 scenarios 3-4, FR-004
- **Objective:** A half-configured sender fails safely.
- **Preconditions:** Mail user set.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send with no password | N/A | Fails naming the missing setting; nothing sent |
| 2 | Send with no sender | N/A | Fails naming the missing setting; nothing sent |
| 3 | Send to a server without encryption | Port 587 | Nothing sent |

**Expected Result (overall):** No mail or password leaves unprotected.

### TC-006: Q1-Q6 and the decisions are written down honestly

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a document check; regression: one-off.
- **Source:** US3, FR-007, FR-008
- **Objective:** The next deploy has the facts.
- **Preconditions:** The plan file and PRD.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read Q1-Q6 | N/A | Each marked `[Observed]` or `[Unknown]`; nothing unseen marked `[Observed]` |
| 2 | Read the decisions | N/A | Plus plan, job location and Resend are named; N6, N7, N11 are Confirmed |

**Expected Result (overall):** The files match what was seen and decided.

### TC-007: The owner can report back every unknown

- **Priority:** P2
- **Labels:** none
- **Label reason:** automation: a document check; regression: one-off.
- **Source:** US1 scenario 3
- **Objective:** Nothing needed for Q3-Q6 is forgotten.
- **Preconditions:** The step list.

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Read the report-back section | N/A | Asks for build log, Node version, root directory and commands, cron or worker, ports 465 and 587, prices |

**Expected Result (overall):** One report answers the open questions.

### TC-008: New setting names are in the example file without values

- **Priority:** P3
- **Labels:** none
- **Label reason:** automation: a file check; regression: covered by an existing unit test of that file.
- **Source:** FR-006
- **Objective:** The names are documented and hold no secret.
- **Preconditions:** N/A

| Step | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open `apps/web/.env.example` | N/A | The new names are listed with empty values |

**Expected Result (overall):** The example file documents the settings.

---

## Not covered or unclear

- SC-001 and SC-002 are checked only after the owner's dry run.
- Edge cases "host cannot set the app folder or Node 24", "out of memory" and "ports closed" depend on what the host shows; no steps can be written before the dry run.
