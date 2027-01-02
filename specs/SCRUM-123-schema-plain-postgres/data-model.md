# Data model (changes only)

## public.app_user (replaces auth.users)

| Column | Type | Rule |
|---|---|---|
| id | uuid | primary key, default `gen_random_uuid()` |
| name | text | not null, default `''` |
| email | text | not null, unique without regard to case; test files give each account an address |
| email_verified | boolean | not null, default false |
| image | text | nullable |
| created_at, updated_at | timestamptz | not null, default `now()` |

The unique rule is an index on `lower(email)`.

`profile`, `portfolio`, `watch` reference it `on delete cascade`, as before.

RLS: `authenticated` selects its own row; `anon` nothing; `service_role` all.

## app.schema_migration

`name text primary key, applied_at timestamptz not null default now()`; RLS on, no grants.

## Roles

`anon`, `authenticated`: NOLOGIN. `service_role`: NOLOGIN BYPASSRLS. `tcgdane_app` (local only): LOGIN NOINHERIT, member of `anon` and `authenticated`.

## Function

`app.current_user_id() returns uuid`: `nullif(current_setting('app.user_id', true), '')::uuid`.
