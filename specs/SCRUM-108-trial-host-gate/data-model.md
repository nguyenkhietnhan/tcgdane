# Records produced by the spike

No database tables belong to the product. These are the records kept in the planning documents.

## Host answer (one per question, Q1 to Q6)

Kept in `planning/vibehost-migration-plan.md` (written in Vietnamese, like the rest of that file).

| Field | Rule |
|---|---|
| Question | Q1 to Q6 |
| Result | yes, no, partly (name the limit) or unknown |
| Tag | `[Observed]`, `[Inferred]` or `[Unknown]` |
| Source | trial test, panel screen or support reply |
| Date | when it was learned |
| Evidence | the probe's output or the quoted reply, without connection details |

Q1, Q2 and the versions in Q4 must be `[Observed]`.

## Decision

| Field | Rule |
|---|---|
| Option | A, B or neither |
| N6, N7, N11 | each confirmed, rejected or replaced, in `planning/tcgdane-prd-v3.md` |
| Reason | the answers it rests on |
| Date and who | the owner |

### How the option follows from the answers

1. Q1 is "no": option B is out.
2. Q1 is "yes" or "partly" (owner accepts the workaround) and Q2 is "yes": option B is possible.
3. Q2 is "no" and Q3 is "yes": option B is still possible; the jobs move to the host.
4. Q2 is "no" and Q3 is "no": option B is out.

Option A also needs the app to run on the host. If neither option holds, the app stays on Vercel
and the move is re-planned. The answers narrow the choice; the owner makes it.
