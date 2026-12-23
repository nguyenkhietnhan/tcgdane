-- SCRUM-130: our own copy of the images. image_url stays the source's address, which the import
-- compares and writes; the key names the copy. Pages get the key only, never the source address.

alter table public.product add column image_key text;
alter table public.card_set add column logo_key text;

-- Same signatures, so the grants stay. The image_url column of the answer now holds the key.
create or replace function public.search_cards(q text, max_results integer default 20)
returns table (
  id bigint,
  name text,
  number text,
  rarity text,
  image_url text,
  set_name text,
  set_code text
)
language sql stable security invoker
set search_path = ''
as $$
  with cleaned as (
    select btrim(regexp_replace(public.search_text(coalesce(q, '')), '\s+', ' ', 'g')) as plain
  ),
  escaped as (
    select plain, replace(replace(replace(plain, '\', '\\'), '%', '\%'), '_', '\_') as esc
    from cleaned
  ),
  words as (
    select w as pat from escaped, unnest(string_to_array(escaped.esc, ' ')) as w where w <> ''
  )
  select p.id, p.name, p.number, p.rarity, p.image_key, s.name, s.code
  from public.product p
  join public.card_set s on s.id = p.set_id
  cross join escaped
  where p.type = 'card'
    and escaped.plain <> ''
    and not exists (
      select 1 from words
      where not (
        public.search_text(p.name) like '%' || words.pat || '%' escape '\'
        or public.search_text(s.name) like '%' || words.pat || '%' escape '\'
        or lower(s.code) like '%' || words.pat || '%' escape '\'
        or lower(coalesce(p.number, '')) like '%' || words.pat || '%' escape '\'
      )
    )
  order by
    case
      when public.search_text(p.name) = escaped.plain then 0
      when public.search_text(p.name) like escaped.esc || '%' escape '\' then 1
      else 2
    end,
    s.release_date desc nulls last,
    p.number,
    p.id
  limit least(greatest(coalesce(max_results, 20), 1), 20)
$$;

create or replace function public.list_set_cards(game_slug text, set_code text, page_size integer default 24, page_offset integer default 0)
returns table (
  id bigint,
  name text,
  number text,
  rarity text,
  image_url text,
  total_count bigint
)
language sql stable security invoker
set search_path = ''
as $$
  select
    p.id,
    p.name,
    p.number,
    p.rarity,
    p.image_key,
    count(*) over ()
  from public.product p
  join public.card_set s on s.id = p.set_id
  join public.game g on g.id = s.game_id
  where g.slug = game_slug
    and s.code = set_code
    and p.type = 'card'
  order by
    p.number is null,
    substring(p.number from '^\D*'),
    substring(p.number from '\d+')::numeric nulls last,
    p.number,
    p.id
  limit least(greatest(coalesce(page_size, 24), 1), 100)
  offset greatest(coalesce(page_offset, 0), 0)
$$;
