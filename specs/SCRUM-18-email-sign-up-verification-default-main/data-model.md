# Data Model: SCRUM-18

No new tables. Changes to existing ones:

- **auth.users** (Supabase): `email_confirmed_at` null means unverified.
- **public.profile**: one row per account, created by the trigger with plan `free` and currency `USD`.
- **public.portfolio**: one row named "Main" per account, created by the trigger.

## Rules

| Rule | Where |
|---|---|
| New `auth.users` row creates one profile and one portfolio "Main" together | trigger `on_auth_user_created` |
| Insert, update and delete on profile, portfolio, holding and watch need `public.is_verified()` and own-rows | write policies (replacing the single "for all" policies) |
| Select stays own-rows only | select policies |
| Trigger and `is_verified()` are not callable through the API | `revoke execute` from public, anon; `is_verified()` granted to authenticated only |

## State

Unverified → (link opened) → Verified. No way back. Deleting the account removes profile and portfolios (existing cascade).
