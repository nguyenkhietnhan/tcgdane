# Vibe Host deploy: the owner's steps (SCRUM-146)

Run commands in **PowerShell 7** from the repository root, on an up-to-date `dev`, with Docker running (`npm run db:up`). Never paste a password or key into chat, a file in the repository or a ticket. Words in `<angle brackets>` are yours to fill in.

The website `tcgdane` and its PostgreSQL 16 database from the dry run are reused. **Do this before any real person signs up**: step 3 deletes every account on the host, and step 6 overwrites the database.

## 1. Settings

Website page > **Cấu hình** > **Biến môi trường**. The internal host and port are on the database page > **Thông tin kết nối** (Host nội bộ, Port nội bộ).

| Name | Value |
|---|---|
| `DATABASE_URL` | `postgresql://tcgdane_app:<app password>@<internal-host>:5432/<database>` |
| `JOB_DATABASE_URL` | `postgresql://tcgdane_jobs:<jobs password>@<internal-host>:5432/<database>` |
| `JOB_DATABASE_PLAIN_HOST` | `<internal-host>`, exactly as in the address above. It has no TLS; every other host still needs `sslmode=verify-full`. |
| `JOB_TRIGGER_SECRET` | a new random value: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `APP_URL`, `AUTH_URL` | the website's address, `https://<name>.n4.tinhgon.xyz` |
| `BETTER_AUTH_SECRET`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_FROM` | keep the dry-run values |

Do **not** set `DATABASE_ADMIN_URL` on the website. Google, Sentry and storage (R2) settings come later (SCRUM-147), so card images stay missing. The logins `tcgdane_app` and `tcgdane_jobs` were made in the dry run (`vibehost-dry-run-steps.md`, 2.5); if a password is lost, set a new one with `\password`.

## 2. Redeploy

If the host database already holds data and `dev` has a new file in `db/migrations`, apply it first (step 3, points 2 and 3, then turn external connection off again): the new code expects the new tables. Since SCRUM-162 the priced cards need `latest_price`, which fills itself from the price tables, also during the data load.

Press **Triển khai lại**, then open the build log (**Lịch sử triển khai** > **Nhật ký**). It must show:

- Node 24 and no `EBADENGINE` warning;
- no "KHÔNG có lockfile" (no lock file) line.

If either fails, stop and send the log (check it for secrets first).

Then, on the database page, choose the website under **Website sử dụng** to link it (the host asks for this so that the two are backed up together). Linking may add connection variables of the host's own: check that the variables above are unchanged, and redeploy again if you had to restore one.

## 3. Load the data

1. Your local database must hold no test data. This must print `0|0`:

   ```powershell
   docker compose exec db psql -U postgres -d tcgdane -At -c "select (select count(*) from card_set where code like 'seed-%'), (select count(*) from fx_rate where source = 'seed')"
   ```

2. Database page: turn **Kết nối từ bên ngoài** (external connection) on, with **only your own IP address** in the list. It is not encrypted. Note the external host, port and superuser name.
3. Bring the tables up to date (without the variable the command works on your local database):

   ```powershell
   $env:DATABASE_ADMIN_URL = "postgresql://<superuser>@<external-host>:<external-port>/<database>"
   $env:PGPASSWORD = Read-Host "Host superuser password" -MaskInput
   npm run db:migrate
   Remove-Item Env:DATABASE_ADMIN_URL, Env:PGPASSWORD
   ```

4. See who is on the host. Only your own test accounts may be there; if not, stop.

   ```powershell
   docker compose exec db psql "postgresql://<superuser>@<external-host>:<external-port>/<database>?sslmode=disable" -c "select email, created_at from public.app_user"
   ```

5. Replace the accounts, catalog, prices and rates. It is one transaction: it all happens or nothing does. The file is about 230 MB, so expect several minutes or more.

   ```powershell
   docker compose exec -T db pg_dump -U postgres -d tcgdane --data-only --no-owner -t public.game -t public.card_set -t public.product -t public.variant -t public.price_point -t public.price_check -t public.price_run -t public.fx_rate -f /tmp/catalog.sql
   docker compose exec db psql "postgresql://<superuser>@<external-host>:<external-port>/<database>?sslmode=disable" -v ON_ERROR_STOP=1 -q -1 -c "delete from public.app_user" -c "delete from public.verification" -c "delete from public.variant" -c "delete from public.product" -c "delete from public.card_set" -c "delete from public.game" -c "delete from public.price_run" -c "delete from public.fx_rate" -f /tmp/catalog.sql
   docker compose exec -T db rm /tmp/catalog.sql
   ```

6. Count the rows on both sides; the two lines must be the same:

   ```powershell
   $count = "select (select count(*) from card_set), (select count(*) from product), (select count(*) from variant), (select count(*) from price_point), (select count(*) from fx_rate)"
   docker compose exec db psql -U postgres -d tcgdane -At -c $count
   docker compose exec db psql "postgresql://<superuser>@<external-host>:<external-port>/<database>?sslmode=disable" -At -c $count
   ```

### Applying the SCRUM-168 migrations to a host that already has data

1. The database needs about 1 GB of free disk: the new price index is built beside the old one. Do not run it while the daily price job runs (22:30 UTC); price writes wait during the build.
2. Apply the migrations as in point 3 above, **before** you redeploy: the new search needs the new columns.
3. Tidy the price table once, as the superuser, so that the history is read from the index at once:

   ```powershell
   docker compose exec db psql "postgresql://<superuser>@<external-host>:<external-port>/<database>?sslmode=disable" -c "vacuum (analyze) public.price_point"
   ```

4. Redeploy, then turn the external connection off again. Open a card page and search in Explore; the runtime log should show no `57014`.

## 4. Check the site

1. Home, `/sets` and `/explore` show data.
2. Sign up with your Resend account's own address, open the verification link (it must stay on the website's address), sign out and sign in.

## 5. Daily prices

The host has no cron, so GitHub asks the app to run the job (`.github/workflows/host-prices.yml`, 22:30 UTC).

1. GitHub > repository **Settings** > **Secrets and variables** > **Actions**: add `HOST_APP_URL` (the website's `https://` address) and `HOST_JOB_TRIGGER_SECRET` (the value of `JOB_TRIGGER_SECRET`).
2. GitHub runs schedules from `main` only. Add **this one file** to `main`, and nothing else: on GitHub open `dev`, copy `.github/workflows/host-prices.yml`, switch to `main`, **Add file** with the same path, and merge it through a pull request. **Never merge `dev` into `main` for this, and leave `prices.yml` as it is.** A push to `main` also makes a new release and redeploys the old app on Vercel.
3. **Actions** > **Host prices** > **Run workflow**, once. It must end green. The price source asks for one full sync a day, so run it by hand again only if it failed.
4. If it fails, the website's log says why (lines starting `Daily run` or `Failed`). The first run adds the days of rates that are missing and can take a while. If the app restarts during the run (too little memory), tell us.

## 6. Backup and restore

1. **Sao lưu** (Backups) > list: take a manual backup, or use the latest automatic **PostgreSQL** one that succeeded, made after step 3.
2. Note the row counts (step 3.6, the host line).
3. **⋮** > **Tải xuống** (download). Keep the file outside the repository: this is the copy off the host.
4. **⋮** > **Khôi phục** (restore). Then check the counts again, and that Home, `/sets` and `/explore` show data. Daily price rows added since the backup are gone; the next run brings today's back.
5. Write down what the restore asked for and how long it took.

## 7. Close up

1. Database page: turn external connection **off**.
2. The superuser password crossed the network unencrypted in step 3: change it (**Xoay mật khẩu**). The website uses the other two logins, so it keeps working; check the home page after.

## 8. Send back

No passwords or keys:

- the Node version and lock file lines of the build log;
- whether linking the database changed any variable;
- the row counts, and whether sign-up and sign-in worked;
- the result of the first **Host prices** run;
- the date of the restore, its steps, and where you keep the copy (not the file);
- the Vibe Host Plus price and renewal price, and the bandwidth limit if shown.
