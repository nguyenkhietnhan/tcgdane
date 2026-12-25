# Implementation Plan: Run TCG Dane on the host

**Branch**: `tickets/SCRUM-146` | **Date**: 2026-12-25 | **Spec**: [spec.md](spec.md)

## Summary

A protected route `/api/jobs/daily` runs the existing price and rate jobs inside the running server; a new workflow calls it daily. One opt-in setting allows an unencrypted connection to one named database host. `apps/web` gets its own lock file. The owner gets one deploy document.

## Technical Context

Node 24, Next.js 16 (`next start`, a long-lived server), PostgreSQL 16, Vitest, GitHub Actions. No new dependency. No database migration.

## Constitution Check

- IV traceable prices: the same ingest code, `source` kept. Pass.
- VI isolation and secrets: secrets only in host and GitHub settings. **Deviation**: the web server holds the jobs login, which bypasses row-level security. Justified: the host has no cron and no TLS for outside access; the owner chose this on 2026-12-25. Limits: only `src/lib/jobs-run` opens it (tested), nothing from the request reaches a query, the route needs a 32-character secret.
- Backups: download a copy off the host and test a restore (owner steps). Pass.
- VII budget: no new service. Pass.
- Daily jobs on GitHub Actions: the schedule stays there; the work runs on the host. Pass.

## Structure

```text
apps/web/src/lib/jobs-db.ts          plain-host setting
apps/web/src/lib/fx/cli.ts           shared "did the rate run succeed" rule
apps/web/src/lib/jobs-run/           secret check, one-at-a-time run state, the run itself
apps/web/src/app/api/jobs/daily/     route (POST start, GET state)
apps/web/scripts/web-lockfile.ts     regenerates apps/web/package-lock.json
apps/web/package-lock.json
apps/web/tests/                      jobs-db, jobs-run, jobs-route, web-lockfile, host-prices workflow
.github/workflows/host-prices.yml
planning/vibehost-deploy-steps.md, planning/vibehost-migration-plan.md
apps/web/.env.example, apps/web/CLAUDE.md, CLAUDE.md
```
