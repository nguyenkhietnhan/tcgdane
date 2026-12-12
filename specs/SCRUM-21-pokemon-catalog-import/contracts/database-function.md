# Contract: `public.import_catalog_card`

Called by the import with the service role. Not executable by `anon` or `authenticated`.

Input (one JSON object): `set_code`, `key`, `name`, `number`, `rarity` (nullable), `image_url` (nullable), `variants` (array of `{ finish, tcgplayer_product_id (nullable) }`, at least one), `tcgdex_card_id`.

Behaviour: finds the set by `(pokemon, set_code)` (error if missing), upserts the product by `(set_id, key)` and each variant by its identity with language `en`, in one transaction, rewriting only rows whose values differ.

Returns: `'added'` (new product), `'updated'` (any value changed or a variant added) or `'unchanged'`.

Errors: unknown set, empty variants, or invalid values raise an error; nothing is written for that card.

A second function or the same file upserts the set: `public.import_catalog_set(code, name, release_date)` with the same access rules, returning the same three words.
