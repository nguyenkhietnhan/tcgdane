# Speed of app.tcgdane.com, longer measurement (SCRUM-171)

- **Run:** 2027-01-01 18:17 to 19:02 UTC (01:17 to 02:02 in Vietnam), from the same computer in Vietnam, Cloudflare edge `SIN` for all requests
- **Host version:** v14
- **Method:** `curl --compressed`, each page once through Cloudflare and once direct to the host every minute for 45 minutes, a new connection each time. The page's HTML only, no images or scripts. 450 requests, all 200.
- **Result:** **the suggested target is not met.** Catalog pages (`/sets`, set page, card page, `/explore`) had a p95 of 1.56 s through Cloudflare and 1.45 s direct to the host.

Times in seconds.

| Page | Path | First byte median / p95 / max | Full page median / p95 / max | Over 1 s |
| --- | --- | --- | --- | --- |
| `/` | Cloudflare | 0.42 / 0.82 / 1.34 | 0.86 / 1.38 / 2.47 | 12 of 45 |
| `/sets` | Cloudflare | 0.45 / 0.92 / 2.38 | 0.60 / 1.12 / 2.68 | 7 of 45 |
| set page (`/sets/pokemon/me05`) | Cloudflare | 0.43 / 0.90 / 1.88 | 0.56 / 1.12 / 2.19 | 3 of 45 |
| card page (`/cards/20988`) | Cloudflare | 0.39 / 1.15 / 1.51 | 0.58 / 1.39 / 1.62 | 6 of 45 |
| `/explore` | Cloudflare | 0.36 / 1.07 / 1.79 | 0.93 / 2.06 / 2.42 | 14 of 45 |
| `/` | direct | 0.20 / 0.32 / 1.80 | 0.62 / 0.90 / 2.30 | 2 of 45 |
| `/sets` | direct | 0.19 / 0.25 / 0.28 | 0.28 / 0.58 / 2.09 | 1 of 45 |
| set page | direct | 0.19 / 0.60 / 0.85 | 0.45 / 1.16 / 2.09 | 5 of 45 |
| card page | direct | 0.19 / 0.29 / 1.33 | 0.38 / 0.75 / 1.63 | 1 of 45 |
| `/explore` | direct | 0.19 / 0.95 / 1.75 | 0.75 / 2.42 / 2.78 | 8 of 45 |

## What it shows

- The slow tail repeats.
- It is not only Cloudflare. Direct to the host, `/explore` is also over 1 s in 8 of 45 requests, and the set page in 5. Cloudflare adds about 0.2 s to the median first byte.
- Medians are still under 1 s everywhere.

## Limits

One computer and one network, at night in Vietnam. The same computer was running builds and tests during part of the run, which may have added to some times. A second network was not measured.

## Next steps (not done)

1. Look at `/explore` on the host first: time its queries and what the page streams.
2. Do not cache whole pages at Cloudflare without a design: pages differ by currency and sign-in, so a cached page could show one visitor another's view.
