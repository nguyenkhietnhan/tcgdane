# Implementation Plan: Retry a failed database connection once

## Summary

`apps/web/src/lib/db/index.ts` opens its connection through a helper that retries once on a connection error. Test in `apps/web/tests/db-connect.test.ts`.

## Constitution Check

Pass: no data, schema or dependency change.
