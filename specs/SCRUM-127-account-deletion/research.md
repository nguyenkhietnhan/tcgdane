# Research

- **Decision**: delete with our own statement, not Better Auth's `deleteUser`. **Why**: the library's flow asks for a password or an emailed link (Google accounts have no password), and one statement is atomic and removes reset links too. **Also considered**: `deleteUser` with hooks.
- **Decision**: delete first, then `signOut` to clear cookies. **Why**: a failed delete leaves the collector signed in with everything intact.
- Foreign keys with `on delete cascade` run as the table owner, so row-level security does not block the cascade, and `app_auth` needs no grant on the collection tables.
