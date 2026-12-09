# Data Model: Delivery Pipeline (F-01)

This story stores no application data. The only structured items are configuration.

## Environment variable list (`.env.example`)

| Field | Meaning |
|---|---|
| Name | Variable name only. Never a value. |
| Where set | Local `.env.local`, Vercel project settings, or GitHub repository secrets |

At the end of F-01 the list is empty or holds a comment only. F-02 and later stories add names (database URL, keys).

## Pipeline status (per pull request or push)

| Field | Values |
|---|---|
| Lint | pass / fail |
| Type check | pass / fail |
| Tests | pass / fail (fail if zero tests ran) |
| Overall | pass only if all three pass |
| Preview address | Present once the preview build finishes |

State is held by GitHub and Vercel, not by the application.
