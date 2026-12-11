-- Every table has access rules, including ones added later (spec.md SC-002).
-- Reads the system catalogs. A failure lists the offending tables.
begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

-- Tables anyone may read. A new table is treated as private unless added here.
create temporary table public_read (name name primary key);
insert into public_read values
  ('game'), ('card_set'), ('product'), ('variant'), ('price_point'), ('price_check');

create temporary view public_relation as
  select c.oid, c.relname as name, c.relkind, c.relrowsecurity
  from pg_class c
  where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f');

select is_empty(
  $$select name from public_relation where relkind in ('r', 'p') and not relrowsecurity order by name$$,
  'every public table has row-level security on'
);

select is_empty(
  $$select r.name from public_relation r
    where r.relkind in ('r', 'p')
      and not exists (select 1 from pg_policy p where p.polrelid = r.oid)
    order by r.name$$,
  'every public table has at least one policy'
);

select is_empty(
  $$select r.name from public_relation r
    where r.name not in (select name from public_read)
      and (has_table_privilege('anon', r.oid, 'select, insert, update, delete, truncate, references, trigger')
        or has_any_column_privilege('anon', r.oid, 'select, insert, update, references'))
    order by r.name$$,
  'visitors have no privilege on private tables'
);

select is_empty(
  $$select r.name, role from public_relation r, unnest(array['anon', 'authenticated']) as role
    where r.name in (select name from public_read)
      and (has_table_privilege(role, r.oid, 'insert, update, delete, truncate, references, trigger')
        or has_any_column_privilege(role, r.oid, 'insert, update, references'))
    order by r.name, role$$,
  'visitors and collectors cannot write catalog or price tables'
);

select * from finish();
rollback;
