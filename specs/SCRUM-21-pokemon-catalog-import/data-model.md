# Data model: Pokémon catalog import

No new tables. The import writes the tables from `supabase/migrations/20261211043515_catalog_and_prices.sql`.

| Table | Written fields | Identity (used for re-runs) | Source |
|---|---|---|---|
| `card_set` | `game_id` (the `pokemon` row), `code`, `name`, `release_date` | `(game_id, code)` | set detail `id`, `name`, `releaseDate` |
| `product` | `set_id`, `key`, `type = 'card'`, `name`, `number`, `rarity`, `image_url` | `(set_id, key)` | card `id`, `name`, `localId`, `rarity`, `image` + `/high.webp` |
| `variant` | `product_id`, `finish`, `language = 'en'`, `tcgdex_card_id`, `tcgplayer_product_id` | `(product_id, finish, language, grade_company, grade_value)` | `variants` flags, `pricing.tcgplayer`, `variants_detailed` |

Not written: `card_set.tcgplayer_group_id` (empty), grade fields (empty), `price_point`, `price_check`.

Rules:
- `rarity`, `image_url` and `tcgplayer_product_id` may be empty; the import never fails on them.
- A card always has at least one variant (Normal if the source lists none).
- A card is written together with all its variants in one transaction.
- Pocket sets (`serie.id = tcgp`) are skipped; so are sealed products.
