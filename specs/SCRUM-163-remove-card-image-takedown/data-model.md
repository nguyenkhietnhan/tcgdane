# Data model

| Table | New column | Meaning |
|---|---|---|
| `product` | `image_removed_at timestamptz` | when the image was removed; null = not removed |
| `product` | `image_removed_key text` | the stored file removed, when known |
| `card_set` | `logo_removed_at timestamptz` | same, for the logo |
| `card_set` | `logo_removed_key text` | same, for the logo |

Removing sets the mark, moves the key to the removed column and clears `image_key` / `logo_key`. Restoring clears both removed columns. Blocked keys for the copy are every removed key and the key of every marked card's source.
