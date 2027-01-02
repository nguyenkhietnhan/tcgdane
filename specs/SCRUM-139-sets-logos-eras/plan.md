# Implementation Plan: SCRUM-139

Constitution check: pass (new column on a public-read table; function grants restated in the migration; data through the existing import; tests with the change).

- `db/migrations/…_set_era.sql`: `card_set.era`; `import_catalog_set(code, name, date, era default null)`; `list_sets` returns `era`, `logo_key` and groups eras.
- `lib/catalog`: map `serie.name` to `era` and pass it on.
- `lib/browse/queries.ts`: era and logo on sets; set cards with their offers.
- `SetList` groups by era; set page header; `CardGrid` renders the shared `CardTile`.
