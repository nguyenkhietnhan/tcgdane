# Contract: `import_catalog_card(p_card jsonb)`

Changes the SCRUM-80 contract in one point. Each entry of `variants` may carry `tcgplayer_id_from_price` (boolean; missing means false; ignored when `tcgplayer_product_id` is null). The kept ID and mark follow [data-model.md](../data-model.md): a marked ID is not cleared by `rejected_tcgplayer_product_ids`. A change of the mark alone counts as `updated`.

Grants are unchanged: `service_role` only. A function without this change ignores the new key, so the script also runs before the migration is applied.
