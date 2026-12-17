# Data model

`fx_rate`: `rate_date date` primary key; `usd_vnd numeric(14,6)` not null, > 0, not NaN; `source text` not null, not blank. RLS on; `anon` and `authenticated` select; `service_role` all.

`profile.currency` ('USD' or 'VND', default 'USD') exists and is unchanged.

Browser cookie `currency`: 'USD' or 'VND'; anything else reads as USD.
