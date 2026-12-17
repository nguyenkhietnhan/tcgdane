# Research

- **Rate source**: `@fawazahmed0/currency-api` on jsDelivr, mirror `*.currency-api.pages.dev`. Free, keyless, CC0, dated files from 2024-03-06 (checked 2026-12-17). Rejected: Frankfurter (ECB rates have no VND); open.er-api.com (no history).
- **Never changing a stored rate**: insert with "ignore duplicates"; no database function needed.
- **Profile wins**: read on the server per request (cookie, then profile when signed in). No sync step at sign-in, so nothing to keep consistent.
- **Selector**: client `select` with an optimistic value and a server action; if the profile write fails the server value comes back.
