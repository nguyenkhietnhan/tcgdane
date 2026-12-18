# Server actions (`app/portfolio/actions.ts`)

Each checks the signed-in user; signed out redirects to `/sign-in?next=%2Fportfolio`.

| Action | Result |
|---|---|
| `createPortfolio(name)` | `ok` or `error` with a message |
| `renamePortfolio(id, name)` | `ok` or `error` |
| `deletePortfolio(id, confirmed = 0)` | `ok`, `confirm` with `holdings` (more holdings than confirmed), or `error` |

Messages: "Enter a name.", "Use at most 100 characters.", "That portfolio no longer exists.", "The default portfolio cannot be deleted.", "Your change was not saved. Please try again."
