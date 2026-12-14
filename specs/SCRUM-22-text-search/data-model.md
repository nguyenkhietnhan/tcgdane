# Data Model: Text search (C-02)

No new tables.

## Read model: search result row

Returned by `search_cards(q, max_results)`.

| Field | Source | Notes |
|---|---|---|
| id | `product.id` | Used as the key and, later, the card page link |
| name | `product.name` | |
| number | `product.number` | May be null |
| rarity | `product.rarity` | May be null; shown blank |
| image_url | `product.image_url` | May be null; shown as a placeholder |
| set_name | `card_set.name` | |
| set_code | `card_set.code` | |

Only `product.type = 'card'` rows are returned.

## Helper

`public.search_text(t)`: lower case without accents, used for matching. No new index: the catalog is about 20,000 rows; add a trigram index only if the timing script fails.

## Browser storage

`tcgdane.recentSearches`: array of up to 10 non-empty strings, newest first, no duplicates (compared in lower case).
