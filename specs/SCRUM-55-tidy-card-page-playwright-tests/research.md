# Research

- **Decision**: Find the Prices section with `getByRole("region", { name: "Prices" })`. **Rationale**: `<section aria-labelledby>` has the region role; no app change or test id needed. **Alternatives**: a test id (needs an app change); `main` locator filtered by heading (fragile).
- **Decision**: Split TC-006 into two tests in one file, with the skip inside the second. **Rationale**: Playwright skips per test; the owner-agreed default (analysis section 9). **Alternatives**: two files (breaks one-file-per-case).
