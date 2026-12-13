# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## Hosted project: auth settings by hand

`config.jsonc` only configures the local stack. In the hosted project's dashboard (Authentication) set the same values:

- Email confirmation on, minimum password length 8, one email a minute, link lifetime 3600 seconds.
- Site URL = the deployed address, so the links in the emails point to `/auth/confirm`.
- Email templates: paste `templates/confirmation.html` (Confirm signup) and `templates/recovery.html` (Reset password). The reset link must keep `type=recovery`.
