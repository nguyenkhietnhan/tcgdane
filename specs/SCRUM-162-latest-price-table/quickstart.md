# Validation

1. `npm run db:test` (includes `latest_price.test.sql`).
2. On a local database with the full history: compute the old priced result, `npm run db:migrate`, compare with the new one (identical), and `explain analyze` both.
3. `npm test`, `npm run lint`, `npm run typecheck`, `npm run time:search`.
4. Host (owner): run `npm run db:migrate` against the host before redeploying, then open Home and `/explore?priced=1&sort=price-desc`.

## Results (2026-12-26, local, 7.6 million price points)

- Priced card list: identical before and after (18,884 cards, no difference either way).
- Old price lookup 4.2 s; new `price-desc` query 0.54 s after a database restart (visitor role, 3 s timeout).
- `time:search`: p95 215 ms.
- Host data load rehearsal (deploy step 3.5) on a copy: 5 min 3 s; 29,226 kept prices, same as the source.
- Local dev server: Home, `price-desc` and `price-asc` answered 200 with cards and no timeout in the log.
- Not checked: the host, and a fully cold disk cache.
