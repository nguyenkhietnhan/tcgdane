# Implementation Plan: Price history backfill

**Branch**: `tickets/SCRUM-129` | **Spec**: [spec.md](spec.md)

## Technical Context

Node 24 scripts (relative `.ts` imports), PostgreSQL (`db/`), 7-Zip for 7z/PPMd. No new npm dependency.

## Constitution Check

Free source (D14/D18); price rows keep their source; server job only, polite to TCGCSV; no secrets. Pass.

## Design

- `db/migrations/20261223100000_backfill_prices.sql`: `backfill_prices(source, date, prices) returns integer` (points added), `service_role` only. Adds points that differ from the latest on or before the date, `on conflict do nothing`; moves `price_check` forward only; records `price_run`.
- `src/lib/prices/backfill.ts`: the day loop (order, missing, failures, stop after 3 in a row, summary).
- `src/lib/prices/archive.ts`: paced download into the cache (`.part` then rename, 7z signature check), extraction of `<date>/3/*` into a new temporary folder, rows parsed as the daily source does.
- `scripts/backfill-prices.ts`: `npm run backfill:prices`.

## Research

- Archive: `https://tcgcsv.com/archive/tcgplayer/prices-YYYY-MM-DD.ppmd.7z`, `<date>/<category>/<group>/prices` as the live JSON. TCGCSV asks not to download an archive twice. Pokémon is category 3.
- 7-Zip, as TCGCSV's FAQ says. bsdtar (tried first) read the first day but failed with "Failed to decode PPMd" on 15 of 84 days; 7-Zip read them. Rejected: an npm 7-Zip binary (new dependency for a one-time script).
- Every run replays all days from the cache in order, so a day filled later also corrects the days after it.
