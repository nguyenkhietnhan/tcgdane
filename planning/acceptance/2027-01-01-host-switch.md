# Host switch of app.tcgdane.com (SCRUM-170)

- **Run:** 2027-01-01, from a computer in Vietnam (Cloudflare reports `loc=VN`, edge `SIN`)
- **Host version:** v14 (branch `dev`)
- **Result:** **Passed.** On 2027-01-02 the owner accepted the speed result: every median is under 1 second, with a slower tail through Cloudflare.

## Rollback

Old record: `CNAME app -> 289ea5820f5b1c9a.vercel-dns-017.com`, DNS only, TTL Auto (300). To roll back, restore it and turn off the Cloudflare header rule "tcgdane origin secret" (`app.tcgdane.com` is its only name now). The Vercel app and Supabase were not touched.

## Changes made

| Where | Change |
|---|---|
| Host | added the domain `app.tcgdane.com`; `APP_URL` and `AUTH_URL` set to `https://app.tcgdane.com`; redeployed |
| Cloudflare | `app` is now `CNAME app-am52uy.n4.tinhgon.xyz`, proxied (first DNS only until the host certificate was issued) |
| Cloudflare header rule | already covered `app.tcgdane.com`; unchanged. Mail records unchanged |

HTTPS on `app` failed between the record change and the host certificate, about two minutes at most.

## Checks

| Check | Result |
|---|---|
| `/`, `/sets`, set page, card page, `/explore` | 200, no redirect, served through Cloudflare |
| Images from `images.tcgdane.com`, price history on a card page | Shown |
| `tcgdane.com` and `http://app.tcgdane.com` redirect to `https://app.tcgdane.com` | Yes (308, 301) |
| 360px viewport (Playwright Chromium), four pages | No sideways scrolling, no broken image, no console error |
| Sign-up with email, open the link, sign in (owner) | Done |
| One wrong password, then the log | `Invalid password` at 17:33 UTC, no `CF_ORIGIN_SECRET` warning |
| Umami | Page views, `sign_up` and `search` in the last 24 hours, `add` in the last 7 days |
| Sentry | Events are labelled `production` |
| `test.tcgdane.com` | Removed (host domain, DNS record, header rule condition); `app` is now the host's primary address |

## Seen in the log and Sentry

About 25 seconds after v14 started (16:33 UTC), a few requests (`/`, and the explore queries) failed with `Connection terminated due to connection timeout` from the database pool. Seen once, not repeated in the log afterwards.

## Speed

Tool: `curl --compressed`, 20 requests per page, one second apart, each on a new connection. Times in seconds. Set page: `/sets/pokemon/me05`; card page: `/cards/20988`.

| Page | Path | First byte median / p90 / max | Full page median / p90 / max | Full page over 1 s |
|---|---|---|---|---|
| `/` | Cloudflare | 0.29 / 0.42 / 0.83 | 0.71 / 1.28 / 1.82 | 4 of 20 |
| `/sets` | Cloudflare | 0.29 / 0.38 / 0.78 | 0.37 / 0.50 / 0.82 | 0 of 20 |
| set page | Cloudflare | 0.30 / 0.33 / 0.36 | 0.46 / 0.72 / 2.68 | 1 of 20 |
| card page | Cloudflare | 0.31 / 0.79 / 1.11 | 0.44 / 0.99 / 1.24 | 1 of 20 |
| `/` | direct to host | 0.15 / 0.16 / 0.25 | 0.51 / 0.69 / 0.78 | 0 of 20 |
| `/sets` | direct to host | 0.16 / 0.21 / 0.26 | 0.24 / 0.31 / 0.52 | 0 of 20 |
| set page | direct to host | 0.15 / 0.18 / 0.25 | 0.35 / 0.54 / 0.72 | 0 of 20 |
| card page | direct to host | 0.15 / 0.18 / 0.57 | 0.27 / 0.42 / 0.68 | 0 of 20 |

Every median is under 1 second. Through Cloudflare 6 of 80 requests took longer; direct to the host none did. The likely cause (not verified) is the extra trip through the Singapore edge. This is one computer over a few minutes.
