# Research

- **Decision**: columns on `product` and `card_set`. **Why**: no new table, survives catalog import (it never writes them). **Alternative**: a block-list table, which needs its own grants and policies.
- **Decision**: purge the Cloudflare cache by hand. **Why**: a purge by API needs a new secret; takedowns are rare.
