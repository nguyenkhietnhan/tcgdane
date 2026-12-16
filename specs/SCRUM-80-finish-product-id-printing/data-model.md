# Data model

No schema change. `variant.tcgplayer_product_id` (nullable integer) keeps its meaning: the TCGplayer product of the plain printing for Normal, Holofoil and Reverse Holofoil.

Import row (in memory and JSON), per variant:

| Field | Meaning |
|---|---|
| `finish` | unchanged |
| `tcgplayerProductId` / `tcgplayer_product_id` | chosen ID or null |
| `rejectedProductIds` / `rejected_tcgplayer_product_ids` | optional; IDs that belong only to other printings |

Stored ID after a re-import: the new ID if there is one; else empty if the old ID is rejected; else the old ID.
