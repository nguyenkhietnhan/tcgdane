# Research: SCRUM-54

- **Decision**: Use React `cache` around `getCard`. **Rationale**: Next.js docs name it for sharing non-`fetch` data between `generateMetadata`, pages and components, scoped to one request. **Alternatives**: pass the card down from the page (not possible, `generateMetadata` runs separately); `unstable_cache` / `use cache` (keeps data across requests, wrong here).
- **Decision**: Test with a memoizing mock of `cache`. **Rationale**: outside a request React's `cache` is a pass-through, so the real one cannot show deduplication in Vitest.
