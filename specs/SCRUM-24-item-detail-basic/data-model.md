# Data model: Item detail, basic

No schema change. Read-only.

- **product** (type `card`): `id`, `name`, `number`, `rarity`, `image_url`, `set_id`.
- **card_set**: `code`, `name`. Linked from the page to `/sets/<code>`.
- **variant**: `finish`, `language`, `grade_company`, `grade_value`; many per product.

View model `CardDetail`: `{ id, name, number|null, rarity|null, imageUrl|null, set: { code, name }, variants: { id, finish, language, grade|null }[] }`. `grade` is `"<company> <value>"` when both exist.
