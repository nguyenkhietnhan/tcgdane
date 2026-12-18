# Data model

## price_run

| Field | Type | Rule |
|---|---|---|
| source | text | not null, not blank |
| data_date | date | not null |

Primary key `(source, data_date)`. No relation to variants. Rows are added by the price job and never updated.

## VariantPrice (app)

Adds optional `checked: { since: string; dates: string[] }`: the source's first recorded date and its recorded dates near the chart's ranges. Absent when the source has none.
