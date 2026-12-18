# Contract: `public.delete_portfolio(p_id uuid, p_confirmed integer) returns jsonb`

Callable by `authenticated`. Runs with the caller's rights.

| Result | When | Action result |
|---|---|---|
| `{"status":"deleted"}` | removed with its holdings | `ok` |
| `{"status":"confirm","holdings":n}` | `n` holdings, more than `p_confirmed` (null or negative count as 0) | `confirm`, `holdings: n` |
| `{"status":"gone"}` | no such portfolio visible to the caller | error "That portfolio no longer exists." |
| `{"status":"default"}` | the default portfolio (also for an unverified caller) | error "The default portfolio cannot be deleted." |
| `{"status":"refused"}` | visible but the caller may not change it (unverified) | error "Your change was not saved. Please try again." |

`deletePortfolio(id, confirmed)` keeps its signature and result type.
