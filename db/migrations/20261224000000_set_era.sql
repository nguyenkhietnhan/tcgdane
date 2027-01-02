-- SCRUM-139: a set's era (the catalog source's series name), and the sets list grouped by it.

alter table public.card_set add column era text;

-- The import takes the era. One without it keeps the stored value.
drop function public.import_catalog_set(text, text, date);

create function public.import_catalog_set(
  p_code text,
  p_name text,
  p_release_date date,
  p_era text default null
) returns text
language plpgsql set search_path = ''
as $$
declare
  v_game_id bigint;
  v_old public.card_set;
  v_era text := nullif(btrim(p_era), '');
begin
  select id into v_game_id from public.game where slug = 'pokemon';
  if v_game_id is null then
    raise exception 'game "pokemon" is missing';
  end if;

  select * into v_old from public.card_set where game_id = v_game_id and code = p_code;
  if not found then
    insert into public.card_set (game_id, code, name, release_date, era)
    values (v_game_id, p_code, p_name, p_release_date, v_era);
    return 'added';
  end if;

  if v_old.name is distinct from p_name or v_old.release_date is distinct from p_release_date
     or v_old.era is distinct from coalesce(v_era, v_old.era) then
    update public.card_set
       set name = p_name, release_date = p_release_date, era = coalesce(v_era, era)
     where id = v_old.id;
    return 'updated';
  end if;
  return 'unchanged';
end;
$$;

revoke all on function public.import_catalog_set(text, text, date, text) from public, anon, authenticated;
grant execute on function public.import_catalog_set(text, text, date, text) to service_role;

drop function public.list_sets(integer, integer);

-- Sets, newest first. The sets of an era stay together, placed by the era's newest set; a set
-- without an era is placed by its own date. No date last, then by name. One page of at most 100.
create function public.list_sets(page_size integer default 24, page_offset integer default 0)
returns table (
  game_slug text,
  code text,
  name text,
  release_date date,
  era text,
  logo_key text,
  card_count bigint,
  total_count bigint
)
language sql stable security invoker
set search_path = ''
as $$
  with sets as (
    select
      g.slug, s.code, s.name, s.release_date, s.era, s.logo_key, s.id,
      case when s.era is null then s.release_date
           else max(s.release_date) over (partition by g.id, s.era) end as era_date
    from public.card_set s
    join public.game g on g.id = s.game_id
  )
  select
    t.slug,
    t.code,
    t.name,
    t.release_date,
    t.era,
    t.logo_key,
    (select count(*) from public.product p where p.set_id = t.id and p.type = 'card'),
    count(*) over ()
  from sets t
  order by t.era_date desc nulls last, t.era nulls last, t.release_date desc nulls last, t.name, t.slug, t.code
  limit least(greatest(coalesce(page_size, 24), 1), 100)
  offset greatest(coalesce(page_offset, 0), 0)
$$;

revoke all on function public.list_sets(integer, integer) from public;
grant execute on function public.list_sets(integer, integer) to anon, authenticated, service_role;
