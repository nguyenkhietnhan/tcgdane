# Contract: search

## GET /api/search?q=<text>

Public; no sign-in needed.

- `q`: the user's text. The server trims it, collapses spaces and cuts it to 64 characters. Under 2 characters after cleaning: `200` with an empty list (no database call).
- **200**: `{ "results": [ { "id": 1, "name": "Pikachu", "number": "025", "rarity": "Common", "imageUrl": "https://...", "setName": "Base Set", "setCode": "base1" } ] }`, at most 20 items, `[]` when nothing matches. `number`, `rarity` and `imageUrl` may be `null`.
- **500**: `{ "error": "search_failed" }` when the database call fails (the error is sent to Sentry; no query text or personal data).
- Response header `Cache-Control: no-store`.

## Database function

`public.search_cards(q text, max_results int default 20) returns table (id bigint, name text, number text, rarity text, image_url text, set_name text, set_code text)`

- Stable, security invoker; `execute` granted to `anon`, `authenticated`, `service_role`.
- Escapes `%`, `_`, `\` in `q`; returns at most `least(max_results, 20)` rows.
