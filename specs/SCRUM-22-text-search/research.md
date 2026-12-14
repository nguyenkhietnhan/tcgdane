# Research: Text search (C-02)

## Matching method
- **Decision**: Postgres `LIKE` on lower-case, unaccented text (`unaccent` only, no `pg_trgm`); the cleaned query is split into words and every word must be contained in the name, the set name, the set code or the number (so `pikachu 025` works).
- **Rationale**: Handles partial words, case and accents inside the free Postgres. About 20,000 rows is small enough for a scan within 500 ms; the timing script is the proof. If it is not, add a trigram index then.
- **Alternatives**: full-text search (poor for partial words like "char"); an external search service (new service, against VII).

## Where the query runs
- **Decision**: a SQL function `search_cards(q text, max_results int default 20)`, called from a route handler `GET /api/search` through the existing server Supabase client.
- **Rationale**: one round trip, the cleaning and the cap stay server side, the function can be tested in pgTAP, and the p95 can be measured on the route.
- **Alternatives**: browser calls Supabase directly (exposes more surface, harder to cap); Server Action (cannot be cancelled by the browser the way a fetch can).

## Wildcards and injection
- **Decision**: the function escapes `%`, `_` and `\` before building patterns; the app trims, collapses spaces and cuts input to 64 characters.
- **Rationale**: spec edge case says these are plain text.

## Recent searches
- **Decision**: localStorage key `tcgdane.recentSearches`, JSON array of strings, newest first, max 10, de-duplicated case-insensitively; every access wrapped in try/catch.
- **Rationale**: agreed in the ticket analysis (section 9); no server personal data.

## Stale answers and speed
- **Decision**: 200 ms debounce, `AbortController` per request, and a request counter so only the latest answer is used.
- **Rationale**: spec FR-002 and FR-005.

## Timing measurement
- **Decision**: a script sends each of 50+ queries 20 times to the function through the server client, reports catalog size, p50 and p95. Run against a local import; the PR states this.
- **Rationale**: ticket analysis section 9.

## Ranking
- **Decision**: order by exact-name match first, then prefix match, then trigram similarity, then set release date (newest first), then number. Keep simple.
