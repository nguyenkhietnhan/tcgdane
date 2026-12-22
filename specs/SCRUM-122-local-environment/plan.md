# Implementation Plan: Local environment (LF-01)

**Branch**: `tickets/SCRUM-122` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

## Summary

Add a `docker-compose.yml` (PostgreSQL 16 and Mailpit), four root npm scripts, the new setting names in `apps/web/.env.example`, a Vitest test that keeps them in place, and the docs. No application code changes.

## Technical Context

- **Language/Version**: YAML (Compose), Node.js 24 npm scripts, TypeScript test
- **Dependencies**: Docker with Compose v2; images `postgres:16`, `axllent/mailpit:v1.27`. No new npm packages.
- **Storage**: PostgreSQL 16 in a named volume. The inbox keeps messages in memory.
- **Testing**: Vitest (file checks), manual run of [quickstart.md](quickstart.md)
- **Platform**: developer computer (Windows, macOS, Linux)
- **Constraints**: no paid service, no host; ports bound to 127.0.0.1

## Constitution Check

| Principle | Result |
|---|---|
| I Decisions | Pass. N-decisions unchanged; local Postgres follows v4 M1 (Confirmed) and the ticket. M3 is still Proposed: noted, local and easy to undo |
| II Scope | Pass. Tooling only |
| III-V Data and money | Not touched |
| VI Data isolation and secrets | Pass. No real secret committed; public dev password, loopback ports only |
| VII Budget and simplicity | Pass. Free images, two containers |
| Workflow | Pass. Tests added; README updated |

No violations. The Supabase app and its files stay untouched.

## Project Structure

```text
docker-compose.yml                  # new
package.json                        # db:up, db:down, db:reset, db:psql
apps/web/.env.example               # new setting names
apps/web/tests/local-env.test.ts    # new
CLAUDE.md, README.md                # new commands
specs/SCRUM-122-local-environment/  # spec, plan, research, quickstart, tasks
```

**Structure Decision**: the compose file sits at the root, as the ticket asks.

## Design

See [research.md](research.md). No data model or external interface is added, so there is no `data-model.md` or `contracts/`.
