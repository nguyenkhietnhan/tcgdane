# Feature Specification: Run TCG Dane on the host

**Feature Branch**: `tickets/SCRUM-146`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "SCRUM-146 C-01 Deploy code and database to the host and set environment variables. As the owner, I want the app running on the host so that collectors can use it." Agreed requirements: `planning/tickets/SCRUM-146.md` sections 6 and 9.

## Clarifications

### Session 2026-12-25

- Q: How long may the scheduled check wait for a run before it fails? → A: 30 minutes, the current price workflow's limit.
- Q: How long must the trigger secret be at least? → A: 32 characters; a shorter one counts as not configured.
- Q: When does the daily run start? → A: 22:30 UTC, after the price source publishes and after the fallback's own run.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Prices stay fresh on the host (Priority: P1)

Once a day the host's prices and exchange rates are updated without the database being reachable from outside. GitHub asks the app to run the update over an encrypted, secret-protected address, then checks how it went.

**Why this priority**: without it the hosted catalog shows stale prices within two days.

**Independent Test**: on a local app with a trigger secret set, a request with the secret starts a run and a later request reports its result; prices in the local database carry their source.

**Acceptance Scenarios**:

1. **Given** a configured secret, **When** a request with that secret asks for a run, **Then** it is accepted at once and prices then rates are updated in the background.
2. **Given** a run is going, **When** another run is asked for, **Then** no second run starts.
3. **Given** a finished run, **When** its state is asked for with the secret, **Then** it says whether prices and rates each succeeded or failed.
4. **Given** no secret or a wrong one, **When** any request arrives, **Then** nothing runs and nothing about the job is shown.
5. **Given** no secret is configured, **When** a request arrives, **Then** the address behaves as if it did not exist.
6. **Given** the daily schedule, **When** the run fails or its result is lost (restart, timeout), **Then** the scheduled check fails visibly.

### User Story 2 - The owner deploys from written steps (Priority: P2)

The owner follows one document to put the current `dev` on the host: redeploy, settings, data load, sign-in check, daily trigger, backup restore, off-host copy, closing outside access.

**Why this priority**: all of the ticket's acceptance criteria are completed by these steps.

**Independent Test**: each step names what to do, what to expect and what to do if it fails; the data load commands work against a database that already holds rows.

**Acceptance Scenarios**:

1. **Given** the dry-run database with old rows and a test account, **When** the data is loaded by the steps, **Then** the catalog, prices and rates match the local ones and no local account or collection is copied.
2. **Given** the steps are done, **When** the owner checks, **Then** home, sets and explore show data and sign-up, verification and sign-in work at the host address.
3. **Given** a host backup, **When** it is restored, **Then** row counts match those taken before.

### User Story 3 - The host installs what was tested (Priority: P3)

The host builds only the web app's folder. It installs the same library versions as the tested ones and uses the required Node version.

**Why this priority**: today each build can pick different versions.

**Independent Test**: a copy of the web app folder alone installs from its lock file and builds; a check fails when the lock file falls behind.

**Acceptance Scenarios**:

1. **Given** only the web app's folder, **When** it is installed and built, **Then** it succeeds with the locked versions.
2. **Given** a dependency change without an updated lock file, **When** the tests run, **Then** they fail.

### Edge Cases

- A run is asked for while the app is restarting: the request fails and the scheduled check reports it.
- The app restarts during a run: the state reads as not run; the check reports a failure.
- The job database setting is missing or names an unreachable server: the run is reported as failed, with no address, login or password in the answer or the log.
- A database on another computer that is not the one named as allowed without encryption is still refused without verified encryption.
- Prices fail: rates are still updated.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST offer a way, over HTTPS, to start the price update followed by the exchange rate update, answering before the work finishes.
- **FR-002**: It MUST require a secret sent in a request header, never in the address; without a configured secret it MUST answer as if absent; a configured secret MUST be at least 32 characters, and a shorter one counts as not configured.
- **FR-003**: At most one run MUST be going at a time.
- **FR-004**: The same secret-protected address MUST report the last run's state (none, running, succeeded, failed) with counts, and MUST NOT return or log connection details or secrets.
- **FR-005**: A failed price update MUST NOT stop the rate update; a run succeeds only if both do.
- **FR-006**: Every saved price MUST keep its source (existing rule).
- **FR-007**: A database connection without verified encryption to another computer MUST stay refused, except to the single host named in a separate setting, which is entered only in the host's settings.
- **FR-008**: Within the web app, only the daily update MUST use the data jobs' database login; nothing from the request MUST reach a query.
- **FR-009**: A daily scheduled workflow with its own file name MUST start a run, wait for its result and fail on failure, lost state or after 30 minutes; it runs at 22:30 UTC; it MUST NOT change the fallback app's price workflow. Without its two repository secrets it MUST NOT call anything.
- **FR-010**: The web app folder MUST carry a lock file matching the tested versions, without breaking the root install, the local build or the fallback's build.
- **FR-011**: An owner's deploy document MUST cover: redeploy and checking the build log, settings by name, linking the database, data load that replaces old catalog rows safely, the trigger secret, the two repository secrets, adding only the workflow file to the fallback's branch (and that this makes a release and redeploys the fallback), sign-in check, backup restore with row counts, one copy kept off the host, and switching outside access off.
- **FR-012**: The migration plan file MUST record what was observed on the host and the decisions of 2026-12-25.
- **FR-013**: No key, password, internal host name or IP address MUST be committed.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After the owner's steps, prices on the host are never older than 48 hours during a week of daily runs.
- **SC-002**: A request without the right secret starts nothing, in every tested case.
- **SC-003**: The owner can complete the deploy from the document alone.
- **SC-004**: The database is not reachable from outside once the data is loaded.
- **SC-005**: Installing the web app folder alone gives the same direct dependency versions as the tested ones.

## Assumptions

- The dry-run website and database are reused; the branch deployed is `dev`.
- `APP_URL` and `AUTH_URL` are the host's own address until the domain moves (SCRUM-147).
- Images and error reporting settings come with SCRUM-147.
- Sign-in is checked with the mail account owner's address; a verified sending domain comes before the cutover.
- The owner's host steps happen after the merge; the ticket is not Done until they pass.
- Until the cutover the fallback and the host each call the price source once a day.
- Whether a full run finishes on the host's small size is only known after the owner runs it.
