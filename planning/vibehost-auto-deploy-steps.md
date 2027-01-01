# Vibe Host automatic deploys: the owner's steps (SCRUM-156)

Goal: a merge into `dev` updates `preview.tcgdane.com`, a merge into `main` updates `app.tcgdane.com`. Never paste a password, key or webhook address into chat, a file in the repository or a ticket.

Seen on the host on 2027-01-02: the website behind `app.tcgdane.com` builds **`dev`**, and **Tự động triển khai từ GitHub** (auto deploy) is off.

> **Do not turn auto deploy on for the live website while it builds `dev`.** Every merge into `dev` would go straight to `app.tcgdane.com`.

## 1. Put the app on `main`

`main` still holds the old Supabase app. Update it from `dev` through a pull request (see `planning/release-process.md`). A push to `main` also makes a release and redeploys the Vercel fallback, which then no longer runs the old app: decide first whether you still need that fallback, and note the old commit of `main` so you can return to it.

## 2. Make the preview pair

The plan had about 0.7 GB of RAM free, so try 512 MB for the website and the smallest size for the database.

1. Create a PostgreSQL 16 database, then its tables and the two logins as in `vibehost-dry-run-steps.md` step 2, with **new** passwords.
2. Create a website from the repository with branch `dev`.
3. Set its variables as in `vibehost-deploy-steps.md` step 1, all with their own values (never those of the live site). `APP_URL` and `AUTH_URL` are `https://preview.tcgdane.com`.
4. Leave out the analytics ID and give Sentry `APP_ENV=preview`, so that testing does not mix with live numbers. Use the local image placeholder or a separate R2 bucket, never the live bucket's write key.
5. Add `preview.tcgdane.com` as a domain of the website and the DNS record the host asks for in Cloudflare.
6. If the build fails for lack of memory, stop: the preview then needs a bigger plan, which is your decision.

## 3. Point the live website at `main`

Website `tcgdane` > **Cấu hình** > **Xác thực Git**: change the branch to `main`, then **Triển khai lại**. Check the home page, a card page and sign-in.

To undo: set the branch back to `dev` and redeploy.

## 4. Turn auto deploy on (both websites)

1. Website page > **Tổng quan** > turn on **Tự động triển khai từ GitHub** and copy the webhook address it shows.
2. GitHub > repository **Settings** > **Webhooks** > **Add webhook**: paste the address, follow what the host page says for the content type and secret, send **push** events only.
3. Check: merge a small change into `dev` and see it on the preview site without pressing anything; see that the live site did **not** rebuild. A push to another branch must not rebuild either site.

## 5. Database changes

The host builds only `apps/web`, so it does not apply `db/migrations`. For each release with a new file there:

1. Apply it to the **preview** database before the merge into `dev`, and to the **live** database before the merge into `main` (`vibehost-deploy-steps.md` step 3, points 2, 3 and 7: external connection on for your IP only, `npm run db:migrate` with `DATABASE_ADMIN_URL`, then off and rotate the password).
2. A migration must keep the running version working, because the old code runs until the build is done.

## 6. A failed build

Not observed yet on this host. Check it once on the preview: push a commit that fails to build (on `dev`, then revert it), confirm the site still serves the previous version and that **Lịch sử triển khai** shows the failure. If the site goes down instead, turn auto deploy off on the live website and deploy by hand.

## 7. Send back

No passwords, keys or webhook addresses: whether steps 4.3 and 6 behaved as described, and the memory the preview build needed.
