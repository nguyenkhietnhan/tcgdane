# Implementation Plan: Local acceptance run

**Branch**: `tickets/SCRUM-144` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

## Summary

Run PRD v4 section 7 on a new clone against an isolated database, and write the result to `planning/acceptance/`. No app code changes.

## Technical Context

Node 24, Next.js 16, PostgreSQL 16 and Mailpit in Docker, Playwright (installed), 7-Zip. No new dependency.

**Isolation**: clone in the session scratchpad; `COMPOSE_PROJECT_NAME=tcgdane-accept`, database 5433, SMTP 1026, inbox 8026, app 3100. These variables are set in the shell for every command (scripts do not read them from `.env.local`), and `.env.local` of the clone points at the same ports.

## Constitution Check

Passes: no decision changed, no paid service, no secret in the repository (the record holds none), sources called at their pacing with the project's User-Agent, ownership tests run.

## Structure

- `planning/acceptance/2026-12-23-local-acceptance.md`: the record.
- `specs/SCRUM-144-local-acceptance-run/`: these documents.
- Temporary scripts (walk-through, timing) stay in the scratchpad.

## Research

- **Restore**: `pg_dump -Fc` leaves out roles, so the drill takes `pg_dumpall --roles-only` too and restores both into a second, new container. Alternative (restore into the same server) would hide the missing-role problem the host will have.
- **Walk-through**: a temporary Playwright script visits each feature at both widths, checks overflow and console errors, and saves screenshots that are then looked at. Alternative (by hand only) is not repeatable.
- **Price archives**: copy `.cache/tcgcsv-archive` into the clone before the backfill and copy new files back afterwards.
