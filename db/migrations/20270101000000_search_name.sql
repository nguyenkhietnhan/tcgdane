-- SCRUM-168: names are kept ready for matching, so a search no longer reworks every card's and set's
-- name (the function cannot be inlined). The database fills the columns, whatever writes the row.

alter table public.product
  add column search_name text generated always as (public.search_text(name)) stored;
alter table public.card_set
  add column search_name text generated always as (public.search_text(name)) stored;

-- Same signature, so the grants stay.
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
        p.search_name like '%' || words.pat || '%' escape '\'
        or s.search_name like '%' || words.pat || '%' escape '\'
        or lower(s.code) like '%' || words.pat || '%' escape '\'
        or lower(coalesce(p.number, '')) like '%' || words.pat || '%' escape '\'
      )
    )
  order by
    case
      when p.search_name = escaped.plain then 0
      when p.search_name like escaped.esc || '%' escape '\' then 1
      else 2
    end,
    s.release_date desc nulls last,
    p.number,
    p.id
  limit least(greatest(coalesce(max_results, 20), 1), 20)
$$;

analyze public.product;
analyze public.card_set;
