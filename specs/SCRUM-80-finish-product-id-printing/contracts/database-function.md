# Contract: `import_catalog_card(p_card jsonb)`

Changes the SCRUM-21 contract in one point. Each entry of `variants` may carry `rejected_tcgplayer_product_ids`, an array of integers.

- A non-null `tcgplayer_product_id` is stored, as before.
- A null one keeps the stored ID, unless the stored ID is in `rejected_tcgplayer_product_ids`; then the column is set to null and the card counts as `updated`.
- A missing or empty array behaves as before.

Grants are unchanged: `service_role` only. A function without this change ignores the new key, so the script also runs before the migration is applied.
