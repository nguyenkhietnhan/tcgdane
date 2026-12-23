# Implementation Plan: SCRUM-125

**Stack**: Next.js 16, `pg`, PostgreSQL 16, Vitest. **Constitution check**: row-level security stays the access rule; money code unchanged; ownership checked on a real database. Pass.

- `lib/db`: `withUser(userId, run)` (role `authenticated`, `app.user_id` local to the transaction).
- `lib/portfolio/{list,holdings,add,change,dashboard-data}` take a `Query`; same row shapes, so the mapping and money code stay.
- `lib/fx/rate`: `usdVndRate(query, date)`, so that a rate is read on the same connection.
- Actions and pages use `getSessionUser`; restore the views; currency on the profile.
- Delete `lib/supabase`, `lib/portfolio/auth.ts`, `lib/fx/rate-supabase.ts` and the two packages.
