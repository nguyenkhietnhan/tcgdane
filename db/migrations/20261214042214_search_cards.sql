-- Text search over cards (SCRUM-22, C-02). No new table: one function over product and card_set.
-- Anyone may call it; it reads only tables anyone may read (security invoker, so row-level security applies).

-- Lower case without accents, for matching, in standard PostgreSQL: split letters from their
-- accents (NFD), drop the combining marks, and treat curly apostrophes as straight ones.
create function public.search_text(t text) returns text
language sql immutable parallel safe
set search_path = ''
as $$
  select lower(translate(
    regexp_replace(normalize(t, NFD), '[\u0300-\u036f]', '', 'g'),
    chr(8216) || chr(8217), ''''''))
$$;

-- Cards whose name, set name, set code or number contains every word of q.
-- %, _ and \ in q are plain text. At most 20 rows, best matches first.
create function public.search_cards(q text, max_results integer default 20)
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
  select p.id, p.name, p.number, p.rarity, p.image_url, s.name, s.code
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

revoke all on function public.search_cards(text, integer) from public;
grant execute on function public.search_cards(text, integer) to anon, authenticated, service_role;
