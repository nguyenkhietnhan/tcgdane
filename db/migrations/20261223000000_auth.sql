-- Sign-in (SCRUM-126): the tables of the sign-in library and the only role that reaches them.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'app_auth') then
    create role app_auth nologin;
  end if;
end;
$$;

grant usage on schema public to app_auth;

create table public.session (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_user on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  -- The sign-in library has these columns; the app stores nothing in them (SCRUM-126).
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index session_user_id_idx on public.session (user_id);

-- One row per way of signing in: a password hash, or a Google account.
create table public.account (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_user on delete cascade,
  account_id text not null,
  provider_id text not null,
  access_token text,
  refresh_token text,
  id_token text,
  access_token_expires_at timestamptz,
  refresh_token_expires_at timestamptz,
  scope text,
  password text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider_id, account_id)
);
create index account_user_id_idx on public.account (user_id);

-- Reset links that have not been used yet.
create table public.verification (
  id uuid primary key default gen_random_uuid(),
  identifier text not null,
  value text not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index verification_identifier_idx on public.verification (identifier);

-- Access: take everything away first, then grant only what is allowed.
revoke all on public.session, public.account, public.verification from public, anon, authenticated;
grant select, insert, update, delete on public.session, public.account, public.verification to app_auth;
grant all on public.session, public.account, public.verification to service_role;
grant select, insert, update, delete on public.app_user to app_auth;

alter table public.session enable row level security;
alter table public.account enable row level security;
alter table public.verification enable row level security;

create policy "sign-in manages sessions" on public.session
  for all to app_auth using (true) with check (true);
create policy "sign-in manages accounts" on public.account
  for all to app_auth using (true) with check (true);
create policy "sign-in manages verifications" on public.verification
  for all to app_auth using (true) with check (true);
create policy "sign-in manages users" on public.app_user
  for all to app_auth using (true) with check (true);
