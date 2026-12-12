-- Catalog import (SCRUM-21): two functions the import script calls with the service role.
-- Each call is one transaction, so a card is written whole or not at all, and a row is
-- rewritten only when a value differs, so a second run changes nothing.
-- They return 'added', 'updated' or 'unchanged'.

create function public.import_catalog_set(
  p_code text,
  p_name text,
  p_release_date date
) returns text
language plpgsql set search_path = ''
as $$
declare
  v_game_id bigint;
  v_old public.card_set;
begin
  select id into v_game_id from public.game where slug = 'pokemon';
  if v_game_id is null then
    raise exception 'game "pokemon" is missing';
  end if;

  select * into v_old from public.card_set where game_id = v_game_id and code = p_code;
  if not found then
    insert into public.card_set (game_id, code, name, release_date)
    values (v_game_id, p_code, p_name, p_release_date);
    return 'added';
  end if;

  if v_old.name is distinct from p_name or v_old.release_date is distinct from p_release_date then
    update public.card_set
       set name = p_name, release_date = p_release_date
     where id = v_old.id;
    return 'updated';
  end if;
  return 'unchanged';
end;
$$;

-- p_card: { set_code, key, name, number, rarity, image_url, tcgdex_card_id,
--           variants: [ { finish, tcgplayer_product_id } ] }
create function public.import_catalog_card(p_card jsonb) returns text
language plpgsql set search_path = ''
as $$
declare
  v_set_id bigint;
  v_old public.product;
  v_product_id bigint;
  v_variant jsonb;
  v_old_variant public.variant;
  v_tcgplayer integer;
  v_keep integer;
  v_result text := 'unchanged';
begin
  if p_card is null
     or jsonb_typeof(p_card -> 'variants') is distinct from 'array'
     or jsonb_array_length(p_card -> 'variants') = 0 then
    raise exception 'a card needs at least one variant';
  end if;

  select s.id into v_set_id
    from public.card_set s
    join public.game g on g.id = s.game_id
   where g.slug = 'pokemon' and s.code = p_card ->> 'set_code';
  if v_set_id is null then
    raise exception 'unknown set %', p_card ->> 'set_code';
  end if;

  select * into v_old from public.product
   where set_id = v_set_id and key = p_card ->> 'key';
  if not found then
    insert into public.product (set_id, key, type, name, number, rarity, image_url)
    values (v_set_id, p_card ->> 'key', 'card', p_card ->> 'name', p_card ->> 'number',
            p_card ->> 'rarity', p_card ->> 'image_url')
    returning id into v_product_id;
    v_result := 'added';
  else
    v_product_id := v_old.id;
    if v_old.name is distinct from p_card ->> 'name'
       or v_old.number is distinct from p_card ->> 'number'
       or v_old.rarity is distinct from p_card ->> 'rarity'
       or v_old.image_url is distinct from p_card ->> 'image_url' then
      update public.product
         set name = p_card ->> 'name', number = p_card ->> 'number',
             rarity = p_card ->> 'rarity', image_url = p_card ->> 'image_url'
       where id = v_product_id;
      v_result := 'updated';
    end if;
  end if;

  for v_variant in select * from jsonb_array_elements(p_card -> 'variants') loop
    v_tcgplayer := (v_variant ->> 'tcgplayer_product_id')::integer;

    select * into v_old_variant from public.variant
     where product_id = v_product_id
       and finish = v_variant ->> 'finish'
       and language = 'en'
       and grade_company is null
       and grade_value is null;
    if not found then
      insert into public.variant (product_id, finish, language, tcgdex_card_id, tcgplayer_product_id)
      values (v_product_id, v_variant ->> 'finish', 'en', p_card ->> 'tcgdex_card_id', v_tcgplayer);
      if v_result = 'unchanged' then v_result := 'updated'; end if;
    else
      -- A run that finds no product ID keeps the one already stored.
      v_keep := coalesce(v_tcgplayer, v_old_variant.tcgplayer_product_id);
      if v_old_variant.tcgdex_card_id is distinct from p_card ->> 'tcgdex_card_id'
         or v_old_variant.tcgplayer_product_id is distinct from v_keep then
        update public.variant
           set tcgdex_card_id = p_card ->> 'tcgdex_card_id', tcgplayer_product_id = v_keep
         where id = v_old_variant.id;
        if v_result = 'unchanged' then v_result := 'updated'; end if;
      end if;
    end if;
  end loop;

  return v_result;
end;
$$;

-- Only server jobs call them; nobody reaches them through the public API.
revoke all on function public.import_catalog_set(text, text, date)
  from public, anon, authenticated;
revoke all on function public.import_catalog_card(jsonb)
  from public, anon, authenticated;
grant execute on function public.import_catalog_set(text, text, date) to service_role;
grant execute on function public.import_catalog_card(jsonb) to service_role;
