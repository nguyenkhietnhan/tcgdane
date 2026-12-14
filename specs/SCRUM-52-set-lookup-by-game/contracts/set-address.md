# Contract: set address

| Address | Result |
|---|---|
| `/sets` | Sets list (unchanged); each row links to `/sets/<game slug>/<code>` |
| `/sets/<game>/<code>[?page=N]` | The set's cards. Game must equal the stored lowercase slug exactly. Unknown game, unknown code in that game, or a bad page: not-found page |
| `/sets/<code>[?page=N]` | Temporary redirect (307) to `/sets/pokemon/<code>[?page=N]` |

`<game>` and `<code>` are percent-encoded when links are built.

Database functions (public, read-only): `list_sets(page_size, page_offset)` and `list_set_cards(game_slug, set_code, page_size, page_offset)`.
