# Data model

No schema change.

**RowPrice** (computed): `finish`, `usd` (current), `previousUsd` (price one day before the last checked date, or null). Null for a card with no priced variant.

Variant order: priced only; language `en` first, then by language; finish Normal, Holofoil, Reverse Holofoil, then by name; ungraded before graded.
