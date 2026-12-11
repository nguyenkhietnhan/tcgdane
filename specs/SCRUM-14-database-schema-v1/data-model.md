# Data Model: Database Schema v1

All tables are in the `public` schema. `auth.users` is provided by Supabase. Who may do what is in the [access contract](./contracts/data-access.md).

```text
game ─< card_set ─< product ─< variant ─< price_point
                                  │  └──< price_check
auth.users ─┬─ profile            │
            ├─< portfolio ─< holding >─┤
            └─< watch >────────────────┘
```

Catalog tables use `bigint` identity keys. Collector tables use `uuid` keys, so IDs cannot be guessed. Text keys and names must not be blank. Every table except the two price tables has `created_at timestamptz not null default now()`.

## Catalog

### game

| Column | Type | Rules |
|---|---|---|
| id | bigint | primary key |
| slug | text | required, unique |
| name | text | required |

Seeded by the migration: `pokemon`, `Pokémon`.

### card_set

Named `card_set` because `set` is an SQL keyword.

| Column | Type | Rules |
|---|---|---|
| id | bigint | primary key |
| game_id | bigint | required → game, delete restricted |
| code | text | required; the importer's stable key (TCGdex set ID) |
| name | text | required |
| release_date | date | optional |
| tcgplayer_group_id | integer | optional; used to find sealed products and prices |

Unique: (game_id, code).

### product

| Column | Type | Rules |
|---|---|---|
| id | bigint | primary key |
| set_id | bigint | required → card_set, delete restricted |
| key | text | required; the importer's stable key within the set |
| type | text | required, `card` or `sealed` |
| name | text | required |
| number | text | optional |
| rarity | text | optional |
| image_url | text | optional |

Unique: (set_id, key).

### variant

| Column | Type | Rules |
|---|---|---|
| id | bigint | primary key |
| product_id | bigint | required → product, delete restricted |
| finish | text | required; TCGplayer's finish name (`Normal`, `Holofoil`, `Reverse Holofoil`, ...) |
| language | text | required, default `en` |
| grade_company | text | optional |
| grade_value | numeric(3,1) | optional |
| tcgdex_card_id | text | optional |
| tcgplayer_product_id | integer | optional, **not unique**, indexed |

Rules: `grade_company` and `grade_value` are both set or both empty. Unique: (product_id, finish, language, grade_company, grade_value), treating empty values as equal (`nulls not distinct`).

## Prices

### price_point

The price of a variant from `effective_date` until the next row for the same source.

| Column | Type | Rules |
|---|---|---|
| variant_id | bigint | → variant, deleted with it |
| source | text | required, not blank |
| effective_date | date | required |
| market_price_usd | numeric(12,2) | required, ≥ 0, not `NaN` |

Primary key: (variant_id, source, effective_date). No other columns, to keep rows small.

Price on day D: the row with the latest `effective_date` ≤ D for that variant and source; none if there is no such row.

### price_check

| Column | Type | Rules |
|---|---|---|
| variant_id | bigint | → variant, deleted with it |
| source | text | required, not blank |
| last_checked_on | date | required |

Primary key: (variant_id, source).

## Collector data

### profile

| Column | Type | Rules |
|---|---|---|
| user_id | uuid | primary key → auth.users, deleted with it |
| plan | text | required, default `free`, `free` or `pro` |
| currency | text | required, default `USD`, `USD` or `VND` |

This feature does not create profiles automatically (A-01).

### portfolio

| Column | Type | Rules |
|---|---|---|
| id | uuid | primary key |
| user_id | uuid | required, default the signed-in user → auth.users, deleted with it; indexed |
| name | text | required, 1-100 characters, not blank |

### holding

| Column | Type | Rules |
|---|---|---|
| id | uuid | primary key |
| portfolio_id | uuid | required → portfolio, deleted with it; indexed |
| variant_id | bigint | required → variant, delete restricted; indexed |
| condition | text | `NM`, `LP`, `MP`, `HP`, `DMG` or empty |
| quantity | integer | required, ≥ 1 |
| purchase_date | date | required, default today |
| cost_usd | numeric(14,2) | optional, ≥ 0 |
| cost_vnd | numeric(18,2) | optional, ≥ 0 |
| cost_currency | text | optional, `USD` or `VND` |
| override_usd | numeric(14,2) | optional, ≥ 0 |
| override_vnd | numeric(18,2) | optional, ≥ 0 |
| override_currency | text | optional, `USD` or `VND` |

Rules:
- The three cost columns are all set or all empty; the same for the three override columns.
- No amount may be `NaN`, which Postgres would otherwise accept as ≥ 0.
- Ungraded card: `condition` required. Sealed product or graded variant: `condition` empty. Enforced by a trigger when a holding is added or its variant or condition is set, so a later catalog correction does not block other edits.
- No unique rule on (portfolio_id, variant_id): merging is the app's job (D19).
- The database rounds amounts to the column's decimals, so the app rounds before saving.
- "Today" is the database's date (UTC), which is a day behind Vietnam before 07:00. The app should send the collector's date (H-02).

### watch

| Column | Type | Rules |
|---|---|---|
| user_id | uuid | default the signed-in user → auth.users, deleted with it |
| variant_id | bigint | → variant, delete restricted; indexed |

Primary key: (user_id, variant_id).

## Requirement coverage

| Requirement | Where |
|---|---|
| FR-001 to FR-004 | game, card_set, product, variant |
| FR-005, FR-005a | price_point, price_check |
| FR-006 | unique rules and primary keys |
| FR-007 | profile |
| FR-008 to FR-011 | portfolio, holding |
| FR-012, FR-013 | watch; `variant_id` on price_point, holding, watch |
| FR-014 to FR-017 | access contract |
| FR-018 | cascades from auth.users |
| FR-019 | restricted deletes on holding.variant_id and watch.variant_id |
