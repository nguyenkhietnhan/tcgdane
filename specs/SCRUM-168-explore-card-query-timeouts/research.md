# Research

Measured 2027-01-01 on the local database (21,439 cards, 7,626,546 price points), role `anon`.

| Before | Value |
|---|---|
| `search_cards('char')`, `('zzzz')` | 184/153 ms, 157 ms |
| Explore text search `char` | 114 ms, 107 ms of it scanning `product` |
| History of the printing with most days (1,047) | 1,047 heap pages, 1,050 read, 282 ms |

## Decisions

- **Stored generated column** `search_name`. Follows every write, data loads included (`pg_dump` data leaves generated columns out). Rejected: a trigram index on the expression (the function cost stays for rows it does not narrow, short words get no help); filling a column from the import (other write paths would miss it).
- **No trigram index**: without the function call the scan of about 500 pages is about 20 ms.
- **Covering primary key**, built with `create unique index ... include` and swapped in with `add constraint ... using index`. Same name, so `on conflict` and later references keep working. Rejected: `cluster` (one-off, not kept up by new rows); a second index (about 0.5 GB more disk for good).
- **Vacuum sooner** (code review): `autovacuum_vacuum_insert_threshold = 10000`, scale factor 0, so the pages of new points are soon marked all-visible. The owner also vacuums once on the host.
- **Own migration file for the key**, so its index build does not run while `product` and `card_set` are locked.

## After (same database, both migrations applied, `price_point` vacuumed)

| Measure | Before | After |
|---|---|---|
| `search_cards('char')`, second run | 153 ms | 25 ms |
| `search_cards('zzzz')` | 157 ms | 28 ms |
| Explore text search `char` (plan) | 114 ms | 11 ms |
| History of one printing, 1,047 days | 1,061 pages, 282 ms | 16 pages, 5 ms, index only, no heap fetches |
| Indexes of `price_point` | 447 MB | 361 MB (freshly built) |

`search_cards` returned identical ids in identical order for `char`, `zzzz`, `pikachu ex`, `farfetch'd` and `25`. `npm run time:search`: p95 37 ms.
