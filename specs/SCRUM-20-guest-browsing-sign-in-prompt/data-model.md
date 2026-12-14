# Data Model: Guest browsing with sign-in prompt

No database change.

**Return path** (not stored in the database): a string, an internal path starting with one `/`, at most 200 characters. Lives in the `next` query parameter, a hidden form field, and the `return-to` cookie (httpOnly, SameSite=Lax, path `/`, 3600 seconds, secure in production). Validated at every read; invalid means absent.
