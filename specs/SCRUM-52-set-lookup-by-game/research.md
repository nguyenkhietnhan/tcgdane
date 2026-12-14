# Research: Look up a set by game as well as code

## Address shape

- **Decision**: `/sets/<game>/<code>` with `game.slug`.
- **Rationale**: `game.slug` is already unique and lowercase; no data change; matches the model game → set. Analysis section 9 auto-accepted it.
- **Alternatives**: a code unique across games (needs a data change and importer rules); a query parameter (weaker address, cache and link meaning).

## Old address

- **Decision**: `redirects()` in `next.config.ts`: `/sets/:code` to `/sets/pokemon/:code`, `permanent: false` (HTTP 307). Next carries the query string, so `?page=2` survives.
- **Rationale**: no page, no Suspense or `cacheComponents` concerns about redirecting inside a render; a real HTTP status. Temporary because the default game may change.
- **Alternatives**: a `[code]` page that calls `redirect()` (not possible beside `[game]`: two dynamic names at one level are not allowed, and a `[game]` page reading `searchParams` needs Suspense); a proxy rule (more code).

## Database functions

- **Decision**: one new migration drops `list_sets(integer, integer)` and `list_set_cards(text, integer, integer)` and creates `list_sets(page_size, page_offset)` with an extra `game_slug` column and `list_set_cards(game_slug, set_code, page_size, page_offset)`. Same grants and attributes.
- **Rationale**: a function's return type or argument list cannot change with `create or replace`; dropping the old signature leaves no overload that still matches code alone.
- **Alternatives**: keep the old function and add an overload (leaves the unsafe path callable).

## `getSet` and the card query

- **Decision**: `getSet(game, code)` selects `card_set` with `game!inner(slug)` and filters `game.slug` and `code`. `getCard` embeds `card_set(code, name, game(slug))`.
- **Rationale**: stays on the existing PostgREST pattern, no new function.

## Search

- **Finding**: `search_cards` rows link to `/cards/<id>` only; no set link, so search needs no change (re-checked during implementation).

## Tests

- pgTAP: two games, same set code, different cards; each call returns only its own; unknown game returns no rows. Update the 14 existing assertions to the new signatures.
- Playwright seeding: `seedSets` creates one game per test today; it must support a given game slug and a second game, and clean up both.
