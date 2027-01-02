# Vibe Host automatic deploys (SCRUM-156)

A merge into `main` updates `app.tcgdane.com`. There is no preview site: it was dropped on 2027-01-02, because it would have used all the memory and CPU left on the plan. Never paste a password, key or webhook secret into chat, a file in the repository or a ticket.

## How it is set up (2027-01-02)

- The website `tcgdane` builds branch **`main`**, folder `apps/web`.
- Website page > **Tổng quan** > **Tự động triển khai từ GitHub** is on.
- GitHub > repository **Settings** > **Webhooks** sends **push** events, as `application/json` with the host's secret. Turning auto deploy off and on makes a new secret, which the webhook then needs.

## Releasing

Merge `dev` into `main` through a pull request (see `release-process.md`). The host rebuilds by itself. Then check the home page, a card page and sign-in.

To deploy by hand: website page > **Triển khai lại**.

## Database changes

The host builds only `apps/web`, so it does not apply `db/migrations`. For each release with a new file there:

1. Apply it to the live database **before** the merge into `main` (`vibehost-deploy-steps.md` step 3, points 2, 3 and 7: external connection on for your IP only, `npm run db:migrate` with `DATABASE_ADMIN_URL`, then off and rotate the password).
2. A migration must keep the running version working, because the old code runs until the build is done.

## A failed build

Not observed yet on this host. **Lịch sử triển khai** should show the failure while the site keeps serving the previous version. If the site goes down instead, turn auto deploy off, revert the change and deploy by hand.
