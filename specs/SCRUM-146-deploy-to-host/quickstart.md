# Quickstart

1. `npm test` (route, run state, plain host, lock file, workflow).
2. Local trial: `npm run db:up`, `npm run build`, start with `JOB_TRIGGER_SECRET` and `JOB_DATABASE_URL` set; POST then GET `/api/jobs/daily` with and without the secret.
3. Copy of `apps/web` alone: `npm ci`, `npm run build`.
4. Host: `planning/vibehost-deploy-steps.md`.
