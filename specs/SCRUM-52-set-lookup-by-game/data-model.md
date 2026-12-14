# Data Model: Look up a set by game as well as code

No table or column changes. Existing structure used:

- `game` (`id`, `slug` unique, `name`)
- `card_set` (`id`, `game_id` → `game`, `code`, `name`, `release_date`; `unique (game_id, code)`)
- `product` (`set_id` → `card_set`, `type`, card fields)

## Function changes (new migration)

| Function | Before | After |
|---|---|---|
| `list_sets(page_size, page_offset)` | returns `code, name, release_date, card_count, total_count` | adds `game_slug` (first column); same ordering and paging |
| `list_set_cards(set_code, page_size, page_offset)` | filters `s.code = set_code` | `list_set_cards(game_slug, set_code, page_size, page_offset)` filters `g.slug = game_slug and s.code = set_code`; unknown game or code returns no rows |

Both stay `stable security invoker`, `search_path = ''`, `revoke all ... from public`, `grant execute ... to anon, authenticated, service_role`. The old signatures are dropped.

## Application types

- `SetSummary` gains `gameSlug`.
- `getSet(game, code)` returns `{ gameSlug, code, name, releaseDate } | null`.
- `CardDetailData.set` gains `gameSlug`.
