# Feature Specification: Automatic build version tag when dev is merged into main

**Feature Branch**: `tickets/SCRUM-67`

**Created**: 2026-12-15

**Status**: Draft

**Input**: User description: "SCRUM-67: Every merge into `main` gets a stable build version (0.2.15, 0.2.16, ...) and every merge into `dev` gets a pre-release version of the next stable build (0.2.15-dev.1, ...). Both are visible in the app and traceable to a git tag, so a smoke test can name the exact build. Old builds keep their numbers (backfill)."

## Clarifications

### Session 2026-12-15

- Q: Should a direct commit to `main` (not a merge from `dev`) also get a stable tag? → A: Yes; the trigger is any push to `main` (the ticket's "direct commits get no tag" applies only to the historical backfill, FR-011).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Name the exact build in a smoke test (Priority: P1)

The owner merges a ticket into `dev` or `dev` into `main`, then opens the deployed app and reads the build version in the page footer. The same version exists as a git tag on the merged commit, so the owner can say precisely which build was tested.

**Why this priority**: This is the purpose of the ticket: traceable builds.

**Independent Test**: Merge a change into `dev`; check that a pre-release tag exists on that commit and that the `dev` preview footer shows it. Merge `dev` into `main`; check the stable tag, the GitHub Release, and the production footer.

**Acceptance Scenarios**:

1. **Given** the latest stable tag is `v0.2.14`, **When** a ticket is merged into `dev`, **Then** the tag `v0.2.15-dev.1` is created on the merge commit; the next merge creates `v0.2.15-dev.2`.
2. **Given** `v0.2.15-dev.3` exists, **When** `dev` is merged into `main`, **Then** `v0.2.15` is created on the merge commit with a GitHub Release, and the next merge into `dev` creates `v0.2.16-dev.1`.
3. **Given** a deployed build, **When** a visitor opens any page, **Then** the footer shows the version of that build: the stable number in production, the pre-release number on the `dev` preview.
4. **Given** pre-release tags exist, **When** the next stable version is computed, **Then** pre-release tags are never used as the base, and `0.2.15-dev.3` sorts below `0.2.15`.

---

### User Story 2 - Two quick merges never share a number (Priority: P1)

Two merges happen within seconds. Each gets its own tag; none is skipped or reused.

**Why this priority**: A duplicated number makes the traceability worthless.

**Independent Test**: Unit test of the next-version computation over a tag list; the workflow serializes runs.

**Acceptance Scenarios**:

1. **Given** two pushes to `dev` in quick succession, **When** the release runs, **Then** it runs one at a time and the tags are consecutive.

---

### User Story 3 - Sprint-end bump by hand (Priority: P2)

At the end of a sprint the owner runs the release workflow by hand and picks patch, minor or major, so the next sprint starts at a new minor (0.3.0).

**Why this priority**: Needed once per sprint, not per merge.

**Independent Test**: Unit test of the bump; run the workflow manually after merge.

**Acceptance Scenarios**:

1. **Given** the latest stable tag is `v0.2.15`, **When** the owner runs the workflow on `main` with `minor`, **Then** `v0.3.0` is created with a GitHub Release.
2. **Given** `v0.3.0` is the latest stable tag, **When** a ticket is merged into `dev`, **Then** the tag is `v0.3.1-dev.1`.

---

### User Story 4 - Errors are traceable to a build (Priority: P2)

Every error event sent to the error-monitoring service carries the build version as its release, so the owner knows which build produced it.

**Why this priority**: Makes the version useful beyond smoke tests.

**Independent Test**: Unit test that the monitoring options carry the version value.

**Acceptance Scenarios**:

1. **Given** a build with a version, **When** an error is reported from the browser, server or edge runtime, **Then** the event's release equals that version.

---

### User Story 5 - Old builds keep their numbers (Priority: P2)

The owner can review the full list of historical tags (v0.1.0 to v0.1.20, v0.2.0 to v0.2.14 and 19 pre-release tags) and push them once, so history and the first automatic release (`v0.2.15`) line up.

**Why this priority**: The automatic numbering needs `v0.2.14` as its base, but the tags are created by the owner by hand, not by the workflow.

**Independent Test**: A dry-run list shows each tag with its commit; every commit exists in the repository.

**Acceptance Scenarios**:

1. **Given** the backfill list, **When** the owner reviews it, **Then** it contains 21 + 15 stable tags and 19 pre-release tags, each on the commit named in the ticket.
2. **Given** the tags are pushed, **When** the workflow next runs on `main`, **Then** the first automatic release is `v0.2.15`.

---

### Edge Cases

- The build starts before the tag exists: the app falls back to the short commit identifier, and the release job asks the host to redeploy so the footer later shows the tag.
- The tag lookup fails (network, rate limit): the build still succeeds, showing the short commit identifier.
- Local development with no version: the footer shows a neutral placeholder and nothing breaks.
- No stable tag exists at all (backfill not pushed): the workflow stops with a clear message instead of inventing a number.
- A manual `minor` or `major` run on `dev`: the pre-release counter restarts for the new base (`v0.3.1-dev.1` after `v0.3.0`).
- The redeploy secrets are absent: the step is skipped with a warning; the release still succeeds.
- A re-run after a partial failure (tag pushed, Release missing) must not create a second tag for the same commit.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On every push to `main`, the system MUST create the next stable tag `v<next>`, where `next` is the highest existing stable tag (matching `vMAJOR.MINOR.PATCH` only) with its patch increased by one, and a GitHub Release for it. It MUST commit nothing to `main`.
- **FR-002**: On every push to `dev`, the system MUST create `v<next>-dev.<N>`, where N is one more than the number of existing `v<next>-dev.*` tags, and MUST NOT create a GitHub Release.
- **FR-003**: Pre-release tags MUST never count as the base for `next`.
- **FR-004**: Release runs MUST be serialized so two quick merges cannot claim the same number.
- **FR-005**: The owner MUST be able to start the release by hand with a `bump` choice of patch, minor or major; minor and major reset the lower numbers (minor gives `v0.3.0` on `main` and `v0.3.1-dev.1` on `dev`).
- **FR-006**: The build MUST expose its version to the app as `NEXT_PUBLIC_APP_VERSION`, taken from the tag on the built commit, falling back to the short commit identifier.
- **FR-007**: A minimal footer MUST be added to every page showing the version (none exists today).
- **FR-008**: The version MUST be the `release` of error events from the browser, server and edge runtimes.
- **FR-009**: If a build ran without the tag, the release job MUST trigger a redeploy using hook addresses stored as secrets (one for production, one for the `dev` preview), and MUST skip that step with a warning if the secrets are absent. Secrets MUST never be logged or committed.
- **FR-010**: The GitHub token used for the tag lookup MUST be optional; without it the lookup is unauthenticated and still falls back to the short commit identifier.
- **FR-011**: A dry-run list of the backfill tags (name, commit) and the exact commands MUST be provided; the system MUST NOT push the historical tags itself. Direct commits to `main` made before this feature get no tag.
- **FR-012**: The process MUST be documented in `CLAUDE.md`, and the new variable names added to `apps/web/.env.example` (names only).
- **FR-013**: Every push to `main` after this feature ships, including a direct commit that is not a merge from `dev`, MUST get a stable tag, because the trigger is any push to `main`.

### Key Entities

- **Stable tag**: `vMAJOR.MINOR.PATCH` on a commit of `main`; has a GitHub Release.
- **Pre-release tag**: `vMAJOR.MINOR.PATCH-dev.N` on a commit of `dev`; no Release.
- **Build version**: the string shown in the footer and sent as the error-monitoring release.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of merges into `dev` and `main` after this ships produce exactly one new tag, with no skipped or duplicated numbers.
- **SC-002**: The footer version of a deployed build matches the git tag of its commit in 100% of builds where the tag existed before the build, and within one redeploy otherwise.
- **SC-003**: After the backfill is pushed, the repository lists 36 stable and 19 pre-release historical tags on the commits named in the ticket, and the first automatic release is `v0.2.15`.
- **SC-004**: Every error event reports the build version as its release.
- **SC-005**: Lint, type check and unit tests are green.

## Assumptions

- The owner reviews and pushes the backfill tags and creates the redeploy hook secrets; the code does not need them to be done first.
- Only the `dev` and `main` branches are released; ticket branches get no version.
- Tags are annotated and created by the repository's automation token; tags created this way do not trigger other workflows.
- This is unplanned CI work and is not added to the sprint plan or the backlog CSV.
- Footer design is minimal (plain small text); no redesign of the shell.
