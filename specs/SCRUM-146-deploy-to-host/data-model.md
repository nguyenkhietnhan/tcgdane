# Data model

No database change. In memory, one value per server:

| Field | Meaning |
|---|---|
| runId | random id of the last run, absent before any |
| state | `none`, `running`, `succeeded`, `failed` |
| startedAt, finishedAt | ISO times |
| prices | `{ ok, priced, added, changed, failures }` |
| fx | `{ ok, added, stored, failures }` |

`failures` is a count. `none` → `running` → `succeeded` or `failed`; a new run starts from any state but `running`.
