# Run guide for the trial

The scripts named here are written during implementation, in `spikes/vibehost-trial/`.

## Before the trial starts

- The probe and the app work against a local plain PostgreSQL container (needs Docker; not the
  Supabase one, which already has the three roles).
- The support questions for Q3, Q5 and Q6 are drafted.

## Owner steps (day 1)

1. Open the trial. Read what it asks for before entering a card or personal details.
2. Create one PostgreSQL database and one app.
3. Put the connection string in an untracked `.env` file in the spike folder, in the app's secret
   settings, and in the repository secret `TRIAL_DATABASE_URL`. Never paste it into chat.
4. Send support the questions.

## Checks

| # | Check | Expected |
|---|---|---|
| 1 | Run the Q1 probe with the trial connection string | a works or fails line for every check in [research.md](research.md), and the PostgreSQL version |
| 2 | Run the connection check from the owner's machine | success or an error code |
| 3 | Push the branch and open the probe workflow's run | the same, from GitHub Actions |
| 4 | If 3 fails: set the scheduled job and wait for two runs | two new rows, or a recorded reason |
| 5 | Open the app's public address | HTTPS, one value from the database, Node 24 |
| 6 | Take a backup and restore it, if offered | the row is back, or "not offered" recorded |

## Before the trial ends

- All six answers are in the migration plan, matching [data-model.md](data-model.md).
- The account is suspended at the end, so copy any evidence first.

## Closing checks

- Search the diff for the database host name and password: no match.
- `.github/workflows/vibehost-probe.yml` is removed, and the owner deletes `TRIAL_DATABASE_URL`.
- `git diff origin/dev -- apps supabase` is empty.
- `npm test` passes.
- The PRD v3 table, migration plan, sprint plan, constitution and `CLAUDE.md` state the same
  fallback rule and option.
