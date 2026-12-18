# Research

- **Stale changes (FR-008)**. Decision: one `update`/`delete` filtered on id, portfolio, quantity, condition and cost; no row matched means changed or gone. Rationale: one statement, so the database re-checks the filter after waiting for a concurrent `add_holding` lock. Alternative: a database function; rejected, it needs a migration applied by hand to the hosted database.
- **Unchanged cost (FR-005)**. Decision: when amount and currency equal those shown, the cost columns are not written. Rationale: the filter proves the shown values are the stored ones.
- **Purchase date for conversion**. Decision: read from the stored row, never from the request.
- **Condition**. Decision: a stored null condition stays null (the database trigger guarantees null means graded or sealed).
