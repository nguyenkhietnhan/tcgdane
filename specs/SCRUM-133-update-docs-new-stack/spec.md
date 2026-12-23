# Feature Specification: Docs for the new stack

**Feature Branch**: `tickets/SCRUM-133` | **Created**: 2026-12-23 | **Ticket**: SCRUM-133

## User Scenarios & Testing

### User Story 1 (Priority: P1)

As a developer, I want the docs to describe the real stack so that nobody follows outdated rules.

**Acceptance Scenarios**:

1. **Given** a fresh clone, **When** a developer follows the README and `CLAUDE.md`, **Then** every command and service named is the one the code uses.
2. **Given** `.env.example`, **When** compared with the variables the code reads, **Then** every variable a person may set is listed and none is stale.

### Edge Cases

- `main` still deploys the Supabase app as the fallback: the docs say which code is which.

## Requirements

- **FR-001**: Root `CLAUDE.md`, `apps/web/CLAUDE.md`, `README.md` and the constitution MUST describe PostgreSQL, Better Auth, the local mail inbox and the storage adapter.
- **FR-002**: `apps/web/.env.example` MUST match the variables the code reads, leaving out those the platform or a script sets for itself.
- **FR-003**: No draft plan or PRD is marked approved, and no constitution principle changes.
- **FR-004**: The docs MUST say that `main` still runs the Supabase app as the fallback.

## Success Criteria

- **SC-001**: No document tells a developer to use Supabase for the code on `dev`.

## Assumptions

- Project skills are outside this ticket.

## Clarifications

### Session 2026-12-23

- No open questions.
