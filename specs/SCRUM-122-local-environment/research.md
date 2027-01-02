# Research

| Decision | Why | Not chosen |
|---|---|---|
| Compose project name `tcgdane-local` | The default name is the folder name, which the Supabase stack also uses in its container names | Default name |
| `axllent/mailpit:v1.27` pinned | Same behaviour on every computer | `latest` |
| Postgres health check `pg_isready -h 127.0.0.1` | During first start the image runs a temporary server on the socket only; a TCP check does not report ready too early | Socket check |
| Mailpit health check `/mailpit readyz` | Built into the image | HTTP client that the image may not have |
| `db:up` uses `up -d --wait` | Returns only when both services are healthy | A wait script |
| `db:reset` is `down --volumes` then `up -d --wait` | Removes only this project's volume and works when stopped | `drop database` (needs a running server) |
| Ports `127.0.0.1:${TCGDANE_DB_PORT:-5432}`, `TCGDANE_SMTP_PORT` 1025, `TCGDANE_INBOX_PORT` 8025 | Not reachable from the network; overridable | Fixed ports |
| User `postgres`, password `tcgdane`, database `tcgdane` | Public development default | A generated secret, which would add a setup step |
