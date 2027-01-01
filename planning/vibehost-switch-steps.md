# Vibe Host switch: the owner's steps (SCRUM-147)

These follow `vibehost-deploy-steps.md`, which must be done first. **Never repeat its data load (step 3): it deletes every account and overwrites prices and history.** Never paste a password or key into chat, a file in the repository or a ticket. `<angle brackets>` are yours to fill in.

The host website is `tcgdane` (`app-am52uy.n4.tinhgon.xyz`). The old Vercel app keeps running throughout.

## 0. Before you start

- [x] Lawyer review of the legal text: skipped by the owner on 2027-01-01.
- [x] The owner confirmed the open points of `planning/legal/legal-text-draft.md` on 2027-01-01.
- [x] A card image can be removed on request (SCRUM-163).

Both are needed before step 5 (public launch). Steps 1 to 4 can be done earlier.

## 1. Accounts

1. **Cloudflare R2:** make a bucket and an access key limited to that bucket (object read and write). Give the bucket the public address `images.tcgdane.com` (bucket settings > custom domain). Check whether R2 asks for a payment card.
2. **Sentry:** make a project for Next.js and note its DSN.
3. **Umami Cloud** (`https://cloud.umami.is`): sign up, read its terms and free tier limits, add a website with the domain `app.tcgdane.com`, and note the **Website ID**.

## 2. Images

On your computer, with `npm run db:up` and the full local catalog. Keep a copy of `apps/web/.env.local`, then set in it:

```
STORAGE_MODE=r2
STORAGE_URL=https://images.tcgdane.com
R2_ACCOUNT_ID=<account id>
R2_BUCKET=<bucket>
R2_ACCESS_KEY_ID=<access key id>
R2_SECRET_ACCESS_KEY=<secret access key>
```

Check `JOB_DATABASE_URL` there names your **local** database, then run `npm run copy:images`. It downloads each image again and puts it in R2; run it again if some fail. Afterwards put your old `.env.local` back.

The host database should already hold the image keys from the data load. Step 4 checks it by looking at the pages. If cards that have an image locally show a placeholder on the host, stop and tell us: only the two columns `product.image_key` and `card_set.logo_key` need updating.

## 3. Host settings

Website page > **Cấu hình** > **Biến môi trường**:

| Name | Value |
|---|---|
| `STORAGE_MODE` | `r2` |
| `STORAGE_URL` | `https://images.tcgdane.com` (now a placeholder) |
| `R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | from step 1 |
| `NEXT_PUBLIC_SENTRY_DSN` | the DSN (check it is not a placeholder) |
| `APP_ENV` | `production` |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | the Website ID |
| `CF_ORIGIN_SECRET` | leave unset until step 4 |

Press **Triển khai lại**. The `NEXT_PUBLIC_*` names, `APP_ENV` and `STORAGE_URL` are read during the build, so every change of them needs a redeploy.

## 4. Cloudflare trial on `test.tcgdane.com`

Cloudflare can proxy only names of your own zone, so the trial does not use the host's `n4.tinhgon.xyz` address.

1. Add `test.tcgdane.com` as a domain of the host website, and in Cloudflare DNS add the record the host asks for. Start with **DNS only** until the host shows its certificate, then turn the proxy **on**.
2. Cloudflare > SSL/TLS: mode **Full (strict)**. Changing it applies to the whole zone; check `tcgdane.com` still opens.
3. Make a random value: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. In Cloudflare > Rules > Transform Rules > **Modify request header**, set the header `x-origin-secret` to it (static value) only when **Hostname** is `test.tcgdane.com` or `app.tcgdane.com` (a custom filter, so that no other site of the zone receives the secret). It replaces anything a visitor sends.
4. Set `CF_ORIGIN_SECRET` to the same value, `APP_URL` and `AUTH_URL` to `https://test.tcgdane.com`, `MAIL_FROM` to an address on `tcgdane.com` (for example `noreply@tcgdane.com`), and redeploy.
5. Check:
   - no redirect loop; home, `/sets`, `/explore` and a card page open, with images from `images.tcgdane.com`;
   - sign up with an address that is **not** your Resend account's, open the link, sign in;
   - enter one wrong password, then read the website's log: it must **not** say `CF_ORIGIN_SECRET is set, but a request from Cloudflare did not carry it` (if it does, the value or the rule is wrong; fix it, redeploy and try again);
   - Umami shows the page views, a search, an add and a sign-up; if nothing arrives, tell us;
   - a Sentry error, if any appears, is labelled `production`.

Without the secret the app counts Cloudflare's own address, so many visitors would share one limit. If you turn the proxy off, remove `CF_ORIGIN_SECRET`.

## 5. Switch `app.tcgdane.com`

`tcgdane.com` keeps redirecting to `app.tcgdane.com`. Accounts and collections of the old app do not move (decision N10).

1. A day before: note the current `app` record exactly as Cloudflare shows it (**this is the rollback**), and lower its TTL to 1 minute.
2. Add `app.tcgdane.com` as a domain of the host website.
3. Set `APP_URL` and `AUTH_URL` to `https://app.tcgdane.com` and redeploy.
4. Change the `app` record to the host's and turn the proxy on. **Do not touch the MX, `resend._domainkey`, `send`, `rsend` or `_dmarc` records.** The certificate may take a few minutes.
5. Repeat the checks of step 4 on `app.tcgdane.com`, including a sign-up.

`HOST_APP_URL` in GitHub may keep the `n4.tinhgon.xyz` address. Remove `test.tcgdane.com` afterwards.

**Rollback:** put the `app` record back to what you noted, with the proxy as it was, and turn off the Cloudflare header rule (`app.tcgdane.com` is its only name since `test` was removed). Do not remove the Vercel project or the Supabase database.

## 6. Measure

- From a place in Vietnam (your phone on mobile data, or a test node in Vietnam), time `/`, `/sets`, one set page and one card page. Each should answer in under 1 second. Record the tool, the numbers and the date in `planning/acceptance/`.
- Open the same pages 360px wide: nothing is cut off and there is no sideways scrolling.

Then tell us, so SCRUM-170 can be closed (SCRUM-147 was closed on 2027-01-01 without the switch). Google sign-in, uptime checks and the first week of price runs are SCRUM-153.
