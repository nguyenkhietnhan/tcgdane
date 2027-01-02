# Research

- **Run in the request's server, after the response.** `next start` is long-lived, so `after()` from `next/server` can finish a run of several minutes; the caller polls, so no proxy timeout applies. Rejected: waiting in the request (proxy timeouts); a child process (the host's start command runs only the app).
- **State in memory.** One server, one run a day. A restart loses it, which the caller treats as failure (runId no longer matches). Rejected: a table (needs a migration for no gain).
- **Lock file.** Running `npm install --package-lock-only` on a copy of `apps/web/package.json` seeded with the root lock keeps every version (tried: 602 entries, 0 differences). npm workspaces ignore the nested lock. A test compares direct dependency versions.
- **Plain host.** Exact host name match from `JOB_DATABASE_PLAIN_HOST`; the other address checks stay.
- **Workflow without checkout.** Bash with `curl` and `node` for JSON; nothing from the repository is needed on `main` but the workflow file.
