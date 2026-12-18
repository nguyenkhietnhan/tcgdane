# Research

- **Range**: 20,000-35,000 VND per USD, bounds included (owner, 2026-12-18). Source values seen: 24,804 (2024-03-06) to 26,419 (2026-01-01).
- **Where to check**: in the source's read step, so the mirror fallback applies. Rejected: in `ingest.ts` (no mirror fallback); a database check constraint (needs a hosted migration and gives no fallback).
