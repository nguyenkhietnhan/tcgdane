# Feature Specification: Release to main as a minor or major version

**Feature Branch**: `tickets/SCRUM-76`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "SCRUM-76: [Release] Let /run-regression-test release to main as a minor or major version" (analysis and agreed decisions: `planning/tickets/SCRUM-76.md`)

## Clarifications

### Session 2026-12-16

- Q: When is the expected version worked out, so that a run resumed after the merge does not count its own release? → A: Before the confirmation, from the tags at that moment; it is saved with the run's state and reused afterwards.
- Q: What happens if the released tag differs from the expected one, or none appears? → A: The run reports the difference on the Regression ticket and in the final report; it never creates, moves or deletes a tag.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A marked merge releases the next minor or major (Priority: P1)

The owner releases a sprint: the merge into `main` says in its subject that it is a minor or major release, and the release gets that version at once, with no second run by hand and no extra patch tag.

**Why this priority**: This is the change that removes the double tag. Without it nothing else in the ticket has an effect.

**Independent Test**: Give the version calculation a commit subject and a list of existing tags and check the tag it chooses.

**Acceptance Scenarios**:

1. **Given** the highest stable tag is `v0.2.16`, **When** a commit whose subject ends in `[bump:minor]` is pushed to `main`, **Then** the release is `v0.3.0` and no `v0.2.17` is created.
2. **Given** the highest stable tag is `v0.2.16`, **When** a commit whose subject ends in `[bump:major]` is pushed to `main`, **Then** the release is `v1.0.0`.
3. **Given** the highest stable tag is `v0.2.16`, **When** a commit with no marker is pushed to `main`, **Then** the release is `v0.2.17`, as today.
4. **Given** `v0.3.0` was just released, **When** a change reaches `dev`, **Then** the build is `v0.3.1-dev.1`.
5. **Given** a commit on `main` already has its stable tag, **When** the release is re-run for it, **Then** no second tag is created.

---

### User Story 2 - The regression run releases with the chosen bump (Priority: P2)

The owner starts the sprint-end regression with a bump, is asked to confirm it before anything reaches `main`, and reads the released version on the Regression ticket.

**Why this priority**: It puts the marker on the merge for the owner, so it is never typed by hand. It needs User Story 1.

**Independent Test**: Read the regression skill's instructions and follow them for each bump: argument, confirmation, merge subject, expected tag, ticket comment.

**Acceptance Scenarios**:

1. **Given** the owner runs `/run-regression-test latest minor` and the suite is green, **When** the run is about to merge into `main`, **Then** it states the bump and the expected version and waits for the owner's confirmation.
2. **Given** the owner confirms a minor or major bump, **When** the run merges into `main`, **Then** the merge subject ends in `[bump:minor]` or `[bump:major]`.
3. **Given** the owner starts the run with no bump argument, **When** it reaches the merge, **Then** it asks to confirm a patch release and merges with no marker.
4. **Given** the owner declines, **When** the run is at the confirmation, **Then** nothing is merged, the Regression ticket gets a comment with what is needed, stays not Done, and the run stops.
5. **Given** a minor release of build `0.2.17-dev.N` with `v0.2.16` as the highest stable tag, **When** the run reports, **Then** it checks for `v0.3.0` (not `v0.2.17`) and the ticket comment says that build `0.2.17-dev.N` was released as `v0.3.0`.

---

### User Story 3 - The new flow is documented (Priority: P3)

Someone reading the project guide learns how a sprint-end bump is now released.

**Why this priority**: The behaviour works without it, but the guide would describe the old two-step flow.

**Independent Test**: Read "Build versions" in the project guide.

**Acceptance Scenarios**:

1. **Given** the change is merged, **When** someone reads "Build versions", **Then** it describes the marker, the bump argument and the confirmation, and that running the release by hand still works.

### Edge Cases

- A marker in the message body, or in the middle of the subject, does not bump: the release is a patch.
- Any other value, such as `[bump:patch]`, `[bump:huge]` or `[BUMP:MINOR]`, gives a patch.
- Spaces after the marker at the end of the subject are ignored.
- A release run by hand keeps using the bump the owner picks there, whatever the commit subject says.
- A push to `dev` ignores the marker, including when `dev` is brought up to the marked commit of `main`.
- A resumed regression run uses the bump it started with, and the expected tag it saved before the merge.
- If the released tag differs from the expected one, or does not appear, the run says so and creates, moves or deletes no tag.
- An unknown bump argument stops the regression run before it does anything.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: On a push to `main`, the release MUST take the bump from the end of the head commit's subject line: `[bump:minor]` or `[bump:major]` exactly, ignoring trailing spaces. Otherwise it MUST raise the patch.
- **FR-002**: A minor bump MUST give `vX.(Y+1).0` and a major bump `v(X+1).0.0`, from the highest stable tag `vX.Y.Z`.
- **FR-003**: A release run by hand MUST keep using the bump picked there, and pushes to `dev` MUST ignore the marker.
- **FR-004**: A re-run for a commit that already has its tag MUST NOT create a second tag.
- **FR-005**: The commit subject MUST be handled as data only; no text in it can run as a command in the release.
- **FR-006**: The regression skill MUST accept an optional second argument after the version: `patch` (default), `minor` or `major`, remember it for a resumed run, and stop on any other value.
- **FR-007**: Before merging into `main`, the regression skill MUST state the bump and the expected version tag and wait for the owner to confirm, on every run including a patch. This is an exception to the skill's rule to keep going without the user.
- **FR-008**: If the owner declines, the skill MUST NOT merge; it saves its state, comments on the Regression ticket, leaves it not Done and stops.
- **FR-009**: For a minor or major bump the skill MUST merge with a subject ending in the matching marker; for a patch it MUST add none.
- **FR-010**: The skill MUST check, report on the ticket and in its final report the expected tag (the highest stable tag before the merge raised by the bump), not the build's version number. The expected tag is worked out before the confirmation and saved with the run's state. If the released tag differs or is missing, the skill reports it and changes no tag.
- **FR-011**: The "Build versions" section of the project guide MUST describe the new flow.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A sprint-end release leaves exactly one new stable tag on `main`, with the minor or major version chosen, and needs no release run by hand.
- **SC-002**: A merge into `main` with no marker gets the same version as before this change.
- **SC-003**: The owner is asked once per regression run, before anything reaches `main`.

## Assumptions

- The marker is read only from the head commit of the push.
- The live result on `main` is first seen at the next real sprint-end regression; in this ticket the version calculation is tested with automated tests and a local run.
- The example versions in the ticket are dated: `v0.2.16` is already released.
- The sprint plan and backlog are unchanged: this is tooling work with no story ID.
