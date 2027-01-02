# Feature Specification: Trial host, answers to Q1-Q6 and a dry run

**Feature Branch**: `tickets/SCRUM-145`

**Created**: 2026-12-24

**Status**: Draft

**Input**: SCRUM-145 (H-01). Report and owner answers: `planning/tickets/SCRUM-145.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Deploy the dry run safely from a written step list (Priority: P1)

The owner follows one list, in order, to create the test website and database on the bought host, load the data and report back what the host shows.

**Why this priority**: the host's limits are only known after a first deploy, and only the owner can do it.

**Independent Test**: the owner can follow the list without asking what a step means, and no step puts a development password or a collector's data on the host.

**Acceptance Scenarios**:

1. **Given** the list, **When** the owner follows it, **Then** the site builds from `dev` and the database holds the schema and the catalog, price and FX data only.
2. **Given** the list, **When** a step touches the database, **Then** every login gets a new random password, the local roles file is never loaded, and outside access is open only for the owner's address and only while restoring.
3. **Given** the deploy is finished, **When** the owner reports, **Then** the list names each thing to copy back: build log, Node version, root directory and commands, cron or worker, ports 465 and 587, prices.

### User Story 2 - Sign-up mail goes through a real mail service (Priority: P1)

A person signing up on the host gets the verification mail, and a reset mail on request.

**Why this priority**: without it nobody can sign in on the host, so the dry run cannot be checked.

**Independent Test**: with mail settings naming a provider, the app signs in to it over an encrypted connection; with only the local inbox settings, local sign-up works as before.

**Acceptance Scenarios**:

1. **Given** a mail user, password and sender are set, **When** the app sends, **Then** it authenticates, uses an encrypted connection and sends from that address.
2. **Given** none of them is set, **When** the app sends locally, **Then** the mail reaches the local inbox from the local sender.
3. **Given** a user is set without a password, **When** the app sends, **Then** it fails with a message naming the missing setting and sends nothing.
4. **Given** the provider refuses encryption, **When** a user is set, **Then** nothing is sent.

### User Story 3 - The answers and decisions are written down (Priority: P2)

Whoever does the deploy next (SCRUM-146) reads one file and knows what the host can do and what was decided.

**Why this priority**: SCRUM-146 depends on it.

**Independent Test**: the plan file marks each of Q1-Q6 `[Observed]` or `[Unknown]` and names the plan, job location and mail sender.

**Acceptance Scenarios**:

1. **Given** the plan file, **When** read, **Then** Q1-Q6 each carry `[Observed]` or `[Unknown]`, and nothing unseen is marked `[Observed]`.
2. **Given** the PRD, **When** read, **Then** N6 (Vibe Host Plus), N7 and N11 are Confirmed, with prices stated as not recorded.

### Edge Cases

- The host cannot set the app folder or Node 24: try a small configuration change; anything bigger is reported first.
- The build runs out of memory: use 1 GB.
- Ports 465 and 587 are both closed: the sender offers 2465 and 2587.
- No domain is verified with the sender yet: only the owner's own address can receive, with the sender's test address.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The repository MUST hold a step list for the dry run covering website, database, settings (names only), checks, report-back items and clean-up.
- **FR-002**: The list MUST NOT load the local roles file or any account, session or collector rows, and MUST NOT contain a secret.
- **FR-003**: The app MUST accept a mail user, password and sender address from settings.
- **FR-004**: When a mail user is set, the app MUST send only over an encrypted connection (port 465 or 2465 from the start; other ports by upgrading), and MUST require a password and a sender.
- **FR-005**: Without those settings the local inbox MUST work as before.
- **FR-006**: The new setting names MUST be listed, without values, in the example environment file.
- **FR-007**: The plan file MUST record Q1-Q6 with their marks, the Plus plan, where the daily jobs run (host cron or worker, else scheduled from GitHub with encryption, else a managed database) and Resend as first mail sender.
- **FR-008**: The PRD MUST mark N6, N7 and N11 Confirmed.

### Out of Scope

- Deploying for real, the domain, images on R2, Cloudflare, monitoring (SCRUM-146, SCRUM-147).
- Any change on the host or the mail account by anyone but the owner.

## Success Criteria *(mandatory)*

- **SC-001**: After the owner's dry run, none of Q1-Q6 lacks a mark, and the test website answers its home page.
- **SC-002**: The owner can sign up on the test website with their own address and receive the verification mail.
- **SC-003**: Local sign-up works with no new setting.
- **SC-004**: No password, key or collector row reaches the repository or the host.

## Assumptions

- The auto-accepted decisions in section 9 of the report are agreed.
- The owner creates the mail account and enters every secret.
- SC-001 and SC-002 are met only after the owner's dry run; the repository work can be merged before.
