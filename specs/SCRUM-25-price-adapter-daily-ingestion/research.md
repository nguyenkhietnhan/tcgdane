# Research

## Source shape (checked 2026-12-17)

- `https://tcgcsv.com/last-updated.txt` → `2026-12-15T20:10:36+0000`
- `/tcgplayer/3/groups` → `{ success, errors, results: [{ groupId, name, ... }] }`, 222 groups
- `/tcgplayer/3/{groupId}/prices` → `results: [{ productId, marketPrice, subTypeName, ... }]`

## Decisions

| Decision | Rationale | Alternatives |
|---|---|---|
| GitHub Actions `schedule` at 21:30 UTC, plus `workflow_dispatch` | Free, logs and failure emails built in, no endpoint to protect; TCGCSV updates around 20:10 UTC | Vercel Cron: needs a protected route and has a time limit |
| One database function per batch of 1,000 | Compare-and-insert is atomic and idempotent; about 40 calls instead of 80,000 | Row-by-row REST writes: slow, not atomic |
| Read all groups | The catalog does not store which group a variant is in | `card_set.tcgplayer_group_id` is not filled |
| Shared paced-fetch helper | TCGdex and TCGCSV need the same pacing and retries | A second copy of the loop |
| Alias names apply only when no row has the exact name | A wrong price is worse than none | Fall through to the alias when the exact row has no market price |
| No Sentry in the job | The job log and GitHub's failure email cover it (agreed in the analysis) | Sentry capture |
