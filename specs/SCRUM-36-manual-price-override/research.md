# Research

- **Decision**: reuse the existing `holding.override_*` columns. **Why**: schema v1 planned them. **Alternative**: a separate table, not needed for one value per holding.
- **Decision**: edit the price in the existing edit form. **Why**: one write path with one "as shown" check. **Alternative**: a separate "Set price" control, more UI and code.
- **Decision**: the rate date is the server's UTC date. **Why**: the portfolio page already takes today's rate that way. **Alternative**: the browser's date, one more client value to validate.
