# Research

- **Decision:** call Umami's send address directly. **Why:** the hosted tracker sends title, referrer and full URL by default and runs third-party code on every page; we send only the FR-002 fields. **Checked:** the tracker at `https://cloud.umami.is/script.js` (2026-12-26) posts to `https://gateway.umami.is/api/send` with `{type, payload:{website, hostname, url, screen, language, name, ...}}`. **Alternative:** the script with `data-auto-track="false"` and `data-before-send`.
- **Not verified:** that Umami accepts an event without `title` and `referrer`; the owner checks the dashboard after setting the ID (in the steps).
- **Decision:** `CF-Connecting-IP` only when the request carries `CF_ORIGIN_SECRET`. **Why:** anyone reaching the host directly can send that header.
