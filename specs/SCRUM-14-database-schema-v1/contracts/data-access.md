# Contract: Data Access

The database is reachable directly over Supabase's API with a public key, so these rules are the interface later stories build on.

## Roles

| Role | Who |
|---|---|
| `anon` | Signed-out visitor |
| `authenticated` | Signed-in collector |
| `service_role` | Server jobs only. Skips row-level security. Its key never reaches the browser. |

## Permissions

Row-level security is on for every table. Anything not listed is refused. `service_role` has full access to all tables.

| Table | anon | authenticated | Rows a collector can reach |
|---|---|---|---|
| game, card_set, product, variant | read | read | all |
| price_point, price_check, price_run (SCRUM-86) | read | read | all |
| profile | none | read; insert (`user_id`, `currency`); update (`currency`) | `user_id` is theirs |
| portfolio | none | read, insert, update (`name`), delete | `user_id` is theirs |
| holding | none | read, insert, update, delete | its portfolio is theirs, both before and after a change |
| watch | none | read, insert, delete | `user_id` is theirs |

## What callers can expect

| Attempt | Result |
|---|---|
| Visitor reads or writes a collector table | permission error |
| Collector reads another's rows | empty result |
| Collector updates or deletes another's rows | 0 rows affected |
| Collector inserts into, or moves a holding to, another's portfolio | row-level security error |
| Collector sets or changes `plan` | permission error |
| Anyone but a server job writes catalog or prices | permission error |
| Delete a variant that is held or watched | foreign key error, even for server jobs |

## Re-running imports (C-01, P-01)

Write with "insert, or update on conflict" on these keys:

| Table | Key |
|---|---|
| game | slug |
| card_set | game_id, code |
| product | set_id, key |
| variant | product_id, finish, language, grade_company, grade_value |
| price_point | variant_id, source, effective_date |
| price_check | variant_id, source |

The price job (P-01) adds a `price_point` only when the price differs from the latest one for that variant and source, and always updates `price_check`.
