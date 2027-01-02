# SCRUM-172: [Host] Database connection times out on the first requests after a redeploy

- **Jira:** https://nguyenkhietnhanit.atlassian.net/browse/SCRUM-172
- **Story ID:** No matching story (open item of SCRUM-170)
- **Analyzed:** 2027-01-02
- **Verdict:** Ready to start

## 1. What the ticket asks for
The first requests after a deploy should succeed instead of failing with a database connection timeout.

## 2. User story analysis
A bug, not a user story; the format and INVEST check are skipped. Seen once, about 25 s after v14 started: `Connection terminated due to connection timeout` on `/` and the explore queries. The cause is not known.

## 3. Acceptance criteria
| # | Criterion | Mark | Note |
| - | --- | --- | --- |
| 1 | The first requests after a deploy succeed | Ambiguous | cannot be reproduced on demand; testable as: a failed first connection attempt does not fail the request |

## 4. Dependencies and blockers
None.

## 5. Conflicts between Jira, sprint plan and PRD
None found.

## 6. Technical approach and subtasks
Proposal: in `lib/db`, when opening a connection fails for a connection reason (connect timeout, refused, reset, database starting up), try once more. No statement has run at that point, so a retry cannot repeat a write. A full pool ("timeout exceeded when trying to connect") is not retried. The 5 s timeout stays. Vitest tests with a fake pool. Under 1 point.

## 7. Risks and open questions
1. The cause is unverified; the retry covers a short outage at start, not a long one. A database that is down now takes up to 10 s to fail instead of 5 s.
2. The sign-in pool is used inside the sign-in library and is not changed; no failure was seen there.

## 8. Verdict
Ready to start.
