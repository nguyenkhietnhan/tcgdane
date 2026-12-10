# Data Model: App Shell, Navigation and Error Monitoring

This feature stores no data. It adds no database, cookies or browser storage. Two fixed shapes are
used in code.

## Navigation section

| Field | Meaning | Values |
|---|---|---|
| label | Text in the top bar | Explore, Sets, Portfolio |
| href | Page it opens | `/explore`, `/sets`, `/portfolio` |

A section is current when the path equals its `href` or starts with `href` followed by `/`. No
section is current on `/`.

## Error report (sent to Sentry, not stored by the app)

| Field | Rule |
|---|---|
| error and stack trace | Included |
| environment | `production`, `preview` or `development` (FR-013) |
| user, email, IP address | Never included (FR-014) |
| cookies, headers, bodies, query parameters | Never included |
