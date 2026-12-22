-- Local development only; never part of db/migrations. The login the app connects with: not a
-- superuser, not exempt from row-level security, and without any right until it switches to
-- anon or authenticated. The password is a public development default, like the one in
-- docker-compose.yml.
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'tcgdane_app') then
    create role tcgdane_app login noinherit password 'tcgdane';
  end if;
end;
$$;

grant anon, authenticated to tcgdane_app;
