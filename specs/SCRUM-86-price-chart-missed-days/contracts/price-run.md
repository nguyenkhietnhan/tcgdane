# Contract: recorded price runs

- `public.price_run`: `select` for `anon` and `authenticated`; all for `service_role`; row-level security with a public read policy.
- `public.record_price_run(p_source text, p_date date) returns void`: `service_role` only. Inserts the pair; a pair already there changes nothing. A null date or blank source raises.
