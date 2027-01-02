-- What Supabase provided, on plain PostgreSQL (SCRUM-123): the three roles, the signed-in user
-- of a connection, and the users table.

-- Roles belong to the whole server, so another database may have made them already.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  -- Server jobs: not limited by row-level security.
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin bypassrls;
  end if;
end;
$$;

create schema if not exists app;
grant usage on schema app to anon, authenticated, service_role;

-- The signed-in user of this connection, or null. The server sets it inside a transaction:
--   select set_config('app.user_id', '<uuid>', true);
-- It is trusted because only the server sends SQL.
create function app.current_user_id() returns uuid
language sql stable
set search_path = ''
as $$ select nullif(current_setting('app.user_id', true), '')::uuid $$;

revoke all on function app.current_user_id() from public;
grant execute on function app.current_user_id() to anon, authenticated, service_role;

create table public.app_user (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  email text not null check (btrim(email) <> ''),
  email_verified boolean not null default false,
  image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index app_user_email_idx on public.app_user (lower(email));

revoke all on public.app_user from public, anon, authenticated;
grant select on public.app_user to authenticated;
grant all on public.app_user to service_role;

alter table public.app_user enable row level security;

create policy "collectors read their own account" on public.app_user
  for select to authenticated
  using (id = (select app.current_user_id()));
