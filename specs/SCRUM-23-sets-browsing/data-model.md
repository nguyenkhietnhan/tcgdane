# Data Model: Sets browsing (C-03)

No table or column changes. Reads existing tables.

- **card_set**: `id`, `code` (unique per game), `name`, `release_date` (nullable).
- **product**: `set_id`, `type` (`card` or `sealed`), `name`, `number` (nullable), `rarity` (nullable), `image_url` (nullable).

## New functions (read-only, `security invoker`, `set search_path = ''`)

- `list_sets(page_size int, page_offset int)` returns `code`, `name`, `release_date`, `card_count`, `total_count`. Order: `release_date desc nulls last`, then `name`, then `code`. `card_count` counts `type = 'card'`. `total_count` is the number of sets overall.
- `list_set_cards(set_code text, page_size int, page_offset int)` returns `id`, `name`, `number`, `rarity`, `image_url`, `total_count`. Only `type = 'card'`. Order: number prefix, numeric part, number text, then `id`; null numbers last. `total_count` is the number of cards in the set. An unknown code returns no rows (the page tells "unknown set" from "empty set" with a separate `getSet` lookup).

Both are granted to `anon`, `authenticated` and `service_role`, and revoked from `public`, as `search_cards` is.
