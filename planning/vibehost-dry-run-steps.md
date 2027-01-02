# Vibe Host dry run: the owner's steps (SCRUM-145)

Run the commands in **PowerShell 7** from the repository root, on an up-to-date `dev`, with Docker running (`npm run db:up`). Never paste a password or key into chat, a file in the repository or a ticket.

Words in `<angle brackets>` are yours to fill in.

For the real deploy use `vibehost-deploy-steps.md`. The host turned out to build only `apps/web`, not the repository root.

## 1. Mail account

1. Create a free account at resend.com and an API key with sending access.
2. No domain is verified yet, so only **your Resend account's own address** can receive, sent from `onboarding@resend.dev`.

## 2. Database

1. In the host dashboard create a **PostgreSQL 16** database. Note its name, superuser, password, the internal address (if one is shown) and the external address.
2. Turn **External connection** on and set the allow-list to **your own IP address only**. An empty list lets anyone try. The connection is not encrypted.
3. Create the tables. Check the variable is set before running: without it the command works on your local database instead.

   ```powershell
   $env:DATABASE_ADMIN_URL = "postgresql://<superuser>@<external-host>:<port>/<database>"
   $env:PGPASSWORD = Read-Host "Host superuser password" -MaskInput
   npm run db:migrate        # must list the migrations as "Applied"
   Remove-Item Env:DATABASE_ADMIN_URL, Env:PGPASSWORD
   ```

4. Copy the catalog, prices and rates. No account or collection is copied.

   ```powershell
   docker compose exec -T db pg_dump -U postgres -d tcgdane --data-only --no-owner -t public.game -t public.card_set -t public.product -t public.variant -t public.price_point -t public.price_check -t public.price_run -t public.fx_rate -f /tmp/catalog.sql
   docker compose exec db psql "postgresql://<superuser>@<external-host>:<port>/<database>?sslmode=disable" -v ON_ERROR_STOP=1 -1 -c "delete from public.game" -f /tmp/catalog.sql
   docker compose exec -T db rm /tmp/catalog.sql
   ```

   It asks for the password. The `delete` removes the one row a migration adds, so that the copy's row can take its place.

5. Create the two logins. **Never load the local roles file** (`db/local`, or `pg_dumpall --roles-only`): its passwords are public. Generate two different passwords and keep them in your password manager:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```

   Open `psql` on the host (the address in step 4) and run these; `\password` asks for the new password without showing it:

   ```sql
   create role tcgdane_app login noinherit;
   grant anon, authenticated, app_auth to tcgdane_app;
   \password tcgdane_app
   create role tcgdane_jobs login noinherit;
   grant service_role to tcgdane_jobs;
   \password tcgdane_jobs
   ```

6. Turn **External connection off**. If the website turns out to need the external address (no internal one), leave it on and tell us: that decides what C-01 must do.

## 3. Website

1. Create a website from the repository with branch **`dev`**. If the "GitHub" source offers no branch, use **Git URL** and give branch `dev` (`main` is the old app). RAM **1 GB**.
2. Set these environment variables on the website's page (if there is no such place, stop and tell us):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | `postgresql://tcgdane_app:<app password>@<internal-host>:5432/<database>` |
   | `APP_URL` | the website's address, `https://<name>.n4.tinhgon.xyz` |
   | `BETTER_AUTH_SECRET` | a new random value (the command in 2.5) |
   | `MAIL_HOST` | `smtp.resend.com` |
   | `MAIL_PORT` | `465` |
   | `MAIL_USER` | `resend` |
   | `MAIL_PASSWORD` | the Resend API key |
   | `MAIL_FROM` | `TCG Dane <onboarding@resend.dev>` |

3. Deploy (or redeploy after setting the variables). From the repository root the build is `npm ci` then `npm run build`, and the start is `npm start`. Node must be 24: the build log must show Node 24 and no `EBADENGINE` warning (`.nvmrc` declares it, at the root and in `apps/web`).

## 4. Check

1. The home page shows cards with prices, and `/sets` lists sets. (A page that loads with an error message means the database is not reached.) Card images are missing: they are not copied until R2 (SCRUM-147).
2. Sign up with your Resend account's address. The verification mail should arrive; open its link.
3. No mail? Look in the website's log for `sign-in email failed`: it names a missing setting, or gives the code (`EAUTH` wrong key; `ETIMEDOUT` or `ESOCKET` port or connection). For a connection code, change `MAIL_PORT` to `587`, redeploy and try again; then `2465`, then `2587`.

## 5. Send back

- The build log (check it for secrets first): does it build from the root, and which **Node** version does it use (Q4)?
- The website's page: can the root directory, build and start commands or Node version be set?
- Is there **cron** or a background worker (Q3)?
- Which mail port worked; did 465 and 587 (Q6)?
- Did the website reach the database by an internal address?
- The price and renewal price of Vibe Host Plus, and the bandwidth limit if shown (Q5).

## 6. Clean up

Delete the test website unless you keep it for SCRUM-146 (it uses one of the 10 services). If you delete it, delete the database too. Check that External connection is off.
