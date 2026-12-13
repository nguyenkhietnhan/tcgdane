# Research: Pokémon catalog import

Probed the public TCGdex API on 2026-12-13 (no key, custom User-Agent).

## Source shape

- `GET /v2/en/sets` returns 221 items with `id`, `name`, `cardCount`. No release date and no series.
- `GET /v2/en/sets/{id}` returns `releaseDate`, `serie.id`, `logo`, and `cards[]` with `id`, `localId`, `name`, `image` only. No rarity.
- `GET /v2/en/cards/{id}` returns `localId`, `name`, `image`, `rarity`, `variants` (flags `normal`, `reverse`, `holo`, `firstEdition`, `wPromo`), `variants_detailed[]` and `pricing.tcgplayer`.
- `image` has no file extension. `{image}/high.webp` answers 200.
- Pocket sets have `serie.id = "tcgp"` (for example set `A1`).
- `variants_detailed[]` may repeat the same type (Charizard `base1-4` lists four `holo` entries: unlimited, shadowless, stamped) and entries may lack `thirdParty`.
- `pricing.tcgplayer` holds one object per TCGplayer finish (`normal`, `holofoil`, `reverse-holofoil`, ...) each with a `productId`. Several finishes can share one product ID (`sv03.5-001`).

## Decisions

1. **Walk**: set list → set detail (needed for release date and series, and to skip Pocket sets) → card detail for each card (needed for rarity, variants, product IDs). About 20,000 requests, paced; there is no bulk endpoint. Alternative rejected: card list in the set detail only, because it has no rarity or variants.
2. **Variants from the `variants` flags**, not from `variants_detailed`, because the detailed list repeats a type (unlimited, shadowless, stamps) and the variant table allows one row per finish. Finish names follow TCGplayer: `normal` → Normal, `reverse` → Reverse Holofoil, `holo` → Holofoil, `firstEdition` → 1st Edition, `wPromo` → W Promo. No flag set → one Normal variant (FR-015).
3. **TCGplayer product ID per variant**: the `productId` under the matching key of `pricing.tcgplayer` (normal, reverse-holofoil, holofoil); if absent, the first `thirdParty.tcgplayer` in `variants_detailed`; otherwise empty (FR-005).
4. **Image address**: store `{image}/high.webp`; empty when the source gives none (FR-008, FR-009). No files are downloaded.
5. **Keys**: set `code` = TCGdex set ID; product `key` = TCGdex card ID; language `en`.
6. **Atomic card write**: one database function (security invoker, `service_role` only) upserts the product and its variants in one transaction and returns added/updated/unchanged. Alternative rejected: separate client upserts, which can leave a card with some variants only.
7. **No change on re-run**: upserts use `on conflict do update ... where (old values) is distinct from (new values)`, so unchanged rows are not rewritten and are counted `unchanged`.
8. **Failure handling**: a failed request is retried up to 3 times with a growing wait; then the card is recorded as failed and the run continues. The exit status is non-zero if any set or card failed.
9. **Running TypeScript**: Node 24 runs `.ts` directly, so the script uses relative imports and `node --env-file`. Alternative rejected: adding `tsx`, a new dependency for no gain.
10. **Options**: `--set <id>` (repeatable) limits a run to chosen sets, for testing and for quick re-runs.
11. **Hosted database**: the migration and the full load are manual owner steps (see quickstart).

## Risks

- TCGdex has no published rate limit or uptime promise; pacing and retries cover it.
- A card with several detailed variants of one type collapses into one variant per finish; per-print differences (shadowless) are not modelled. Accepted for the MVP.
