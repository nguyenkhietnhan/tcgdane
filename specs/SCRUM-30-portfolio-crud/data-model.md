# Data model

**portfolio** (existing) plus `is_default boolean not null default false`.

- At most one default per user (partial unique index).
- Sign-up trigger inserts "Main" with `is_default = true`.
- Backfill: a "Main" for every account with no portfolio; then mark the oldest "Main", else the oldest, per user.
- Collectors may insert only `id`, `user_id`, `name`; may update only `name`; may not delete a default.
- `name`: trimmed, 1 to 100 characters (existing check).

**holding** (existing): counted per portfolio; removed by cascade.
