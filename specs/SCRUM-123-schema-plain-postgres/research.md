# Research

- **Runner**: own script with `pg`. Alternatives: `node-pg-migrate` (more features than needed, its own file format rules), `psql` through `docker compose exec` (works only for the local container, not for a host).
- **One transaction per file, advisory lock** so two runs cannot apply the same file. No checksum of applied files.
- **Accent folding without `unaccent`**: `normalize(t, NFD)`, remove U+0300-U+036F, replace U+2019 with `'`, lower case. All immutable, standard PostgreSQL. Alternative `translate()` with a letter list was rejected as incomplete.
- **pgTAP**: not in the official image; installed by `db/docker/Dockerfile`. Tests keep `create extension ... with schema extensions` inside their rolled-back transaction and add the schema to the search path.
- **Scratch database for tests**: roles are shared by the server, so migrations create them only if missing.
- **Login role**: `tcgdane_app`, NOINHERIT, in `db/local/`, applied only with `--local`.
