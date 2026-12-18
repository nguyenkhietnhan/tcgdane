# Data model

`variant.tcgplayer_id_from_price boolean not null default false`: the stored `tcgplayer_product_id` was named by the source's price data. Existing rows start false.

Mapper row: optional `productIdFromPrice`, sent as `tcgplayer_id_from_price`.

| Run result for the finish | Stored ID | Mark |
|---|---|---|
| ID from prices | that ID | true |
| ID from details, different from stored | that ID | false |
| ID from details, same as stored | unchanged | unchanged |
| No ID, stored is rejected and unmarked | empty | false |
| No ID, otherwise | unchanged | unchanged |
