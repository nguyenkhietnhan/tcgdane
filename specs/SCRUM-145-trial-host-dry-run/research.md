# Research

- **SMTP security**: `secure: true` for ports 465 and 2465, else `requireTLS: true`, whenever `MAIL_USER` is set. Nodemailer then refuses to authenticate or send without TLS. With no user, keep today's plain send (local inbox). Alternative, a `MAIL_SECURE` switch: rejected, one more setting that can be wrong.
- **Data for the trial database**: migrations first, then a data-only dump of `game`, `card_set`, `product`, `variant`, `price_point`, `price_check`, `price_run`, `fx_rate`. A migration already inserts the Pokémon row into `game`, so it is deleted before the restore. Alternative, a full dump without collector data: rejected, it needs the local roles.
- **Logins**: created by hand on the host with `\password`, so no password is written to a file or a command.
- **Jobs on the host** (note for SCRUM-146): `lib/jobs-db.ts` demands `sslmode=verify-full` for any database not on `localhost`, so a host cron job reaching the database by an internal name would be refused. Not changed now; the address is not known before the dry run.
