# Plan: keeping legal requests and protecting the mail quota (SCRUM-166)

**Status: Proposed, 2027-01-02. Not binding until the owner approves it.** Nothing here has been carried out. This is not legal advice.

## Facts

- `contact@tcgdane.com` is received by Resend (SCRUM-165). Resend receives mail for every address at `tcgdane.com`.
- Resend's free plan: 100 emails a day and 3,000 a month, **counting sent and received**, and 30 days of data retention (resend.com quota and pricing pages, read on 2027-01-02).
- Sign-up verification and password reset mail use the same quota. The app already limits its own sending to 200 an hour and reports a failed send to Sentry as `sign-in email failed`.
- The privacy page promises a reply within 2 working days and completion in 10 to 20 days, extendable once. Mail that disappears after 30 days cannot show that this was met.

## 1. Keeping requests and replies

**Proposed:** the owner saves each takedown or privacy request and its reply, by hand, in a private folder that is backed up.

| Question | Proposal |
| --- | --- |
| What | The request, the reply, and any later messages of the same case, each as a file (`.eml` or PDF). A one-line record per case: date received, type, date replied, date done. |
| Where | A folder outside Resend and outside this repository (the repository is public). A second copy on another disk or a private cloud folder, not Gmail. |
| How long | 2 years after the case is closed, then delete. |
| Who and when | The owner. Check Resend once a week at least (this also keeps the 2 working day reply, so check on working days) and save a case the day it is closed, never later than 21 days after it arrived. |

Also add one line to the privacy page: requests and replies are kept for 2 years after they are closed. Today the page says data is kept while the account exists, which would not cover this.

Rejected: a paid Resend plan for longer retention (cost, and it still ties the record to one provider); automatic export by a Resend webhook (code to build and run for a few messages a year).

## 2. Protecting the quota from spam

**Proposed:** notice it early, and have one written action ready.

1. **Notice:** a Sentry alert that emails the owner when `sign-in email failed` occurs. A blocked sign-up then shows within minutes instead of through a complaint.
2. **Look:** once a week, read Resend's usage page. Act if received mail passes about 30 a day or 1,000 a month.
3. **Act:** if spam is eating the quota, remove the receiving MX record of `tcgdane.com` in Cloudflare for a few days. Sending keeps working. While it is off, mail to `contact@` does not arrive, so do this only for a real flood and put the record back.
4. **If it keeps happening:** the owner chooses between a separate mailbox provider for `contact@` (its mail then no longer counts against Resend) and a paid Resend plan.

Rejected: filtering in the app (Resend has already counted the message when it arrives).

## Decisions for the owner

1. Approve keeping requests for 2 years by hand? (Or another period or place.)
2. Approve the Sentry alert, the weekly look and the MX switch-off as the spam response?
3. May the privacy page get the retention line?

## Follow-up tickets, once approved

- Privacy page: add the retention of requests and replies.
- Sentry: alert rule for `sign-in email failed`.
- Written steps for saving a case and for switching receiving off and on.
