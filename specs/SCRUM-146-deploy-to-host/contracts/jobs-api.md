# `/api/jobs/daily`

Header `Authorization: Bearer <JOB_TRIGGER_SECRET>`. All answers are `Cache-Control: no-store`.

| Case | Answer |
|---|---|
| no secret configured, or under 32 characters | 404, empty |
| header missing or wrong | 401, empty |
| POST, idle | 202, the run state (`running`) |
| POST while running | 409, the running state |
| GET | 200, the run state |

Request body and query are ignored.

## Workflow `host-prices.yml`

22:30 UTC and manual. Secrets `HOST_APP_URL`, `HOST_JOB_TRIGGER_SECRET`; if either is missing it warns and calls nothing. The address must be `https://` (or `http://localhost` for a local trial). POST (202 or 409 accepted), then GET every 30 s for at most 30 minutes. Green only when the same runId ends `succeeded`.
