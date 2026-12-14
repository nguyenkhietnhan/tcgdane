# Research: Item detail, basic

- **Decision**: One query with embedded relations: `product` filtered by `id` and `type = 'card'`, selecting `card_set(code, name)` and `variant(...)`. **Rationale**: one round trip, no new database function, all tables are public-readable. **Alternatives**: an RPC (needless; no ordering or paging problem); three queries (slower).
- **Decision**: `parseCardId` accepts only `^[1-9][0-9]{0,14}$`. **Rationale**: ids are bigint; rejecting other text avoids a database error and gives a clean 404. **Alternatives**: `Number()` coercion (accepts `1e3`, `0x10`).
- **Decision**: Variants ordered by finish name then language in code. **Rationale**: stable display; the table API ordering on embeds is awkward.
- **Decision**: Plain `<img>`, as in `CardGrid`. **Rationale**: no image loader or remote host config exists.
- **Decision**: Page metadata through `generateMetadata` using the same query. **Alternatives**: static title (fails FR-008).
