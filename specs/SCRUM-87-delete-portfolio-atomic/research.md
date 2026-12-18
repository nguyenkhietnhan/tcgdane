# Research

## Locking

- **Decision**: `select ... for update` on the portfolio row, then count in a later statement, in a `plpgsql` function.
- **Rationale**: inserting a holding, or moving one in, takes `for key share` on the portfolio row for its foreign key, which conflicts with `for update`. Writers already in flight are waited for and then seen (each statement gets a new snapshot under read committed); later ones wait and fail on the foreign key once the portfolio is gone.
- **Alternatives**: one `delete ... where (select count(*)) <= n` statement (its count uses the snapshot taken before waiting); serializable isolation (the API cannot set it per call without retries); a trigger (cannot know the confirmed count).

## Rights

- **Decision**: `security invoker`; execute for `authenticated` only. The direct table delete stays granted.
- **Rationale**: policies already say who may delete. The grant is needed by the fallback.

## Database without the function

- **Decision**: fall back to the previous two-step path only on PostgREST `PGRST202`.
- **Rationale**: the app is deployed before the owner migrates the hosted database. Any other error is "not saved".

## Concurrency test

- **Decision**: a shell script with two `psql` sessions in the local database container, run by the CI `database` job.
- **Rationale**: pgTAP runs in one session. No new dependency.
