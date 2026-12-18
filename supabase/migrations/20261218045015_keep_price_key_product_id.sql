-- SCRUM-82: remember that the source's price data named a variant's product ID, and never
-- clear such an ID as another printing's. Existing rows start unmarked.
-- "create or replace" keeps the grants of 20261212170349 (service_role only).

alter table public.variant
  add column tcgplayer_id_from_price boolean not null default false;

create or replace function public.import_catalog_card(p_card jsonb) returns text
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
  v_from_price boolean;
  v_mark boolean;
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
    v_from_price := v_tcgplayer is not null
      and coalesce((v_variant ->> 'tcgplayer_id_from_price')::boolean, false);

    select * into v_old_variant from public.variant
     where product_id = v_product_id
       and finish = v_variant ->> 'finish'
       and language = 'en'
       and grade_company is null
       and grade_value is null;
    if not found then
      insert into public.variant (product_id, finish, language, tcgdex_card_id, tcgplayer_product_id,
                                  tcgplayer_id_from_price)
      values (v_product_id, v_variant ->> 'finish', 'en', p_card ->> 'tcgdex_card_id', v_tcgplayer,
              v_from_price);
      if v_result = 'unchanged' then v_result := 'updated'; end if;
    else
      -- A run that finds no product ID keeps the one already stored, unless the import says
      -- that ID belongs to another printing and the price data never named it.
      v_keep := coalesce(
        v_tcgplayer,
        case
          when not v_old_variant.tcgplayer_id_from_price
               and coalesce(v_variant -> 'rejected_tcgplayer_product_ids', '[]'::jsonb)
                   @> to_jsonb(v_old_variant.tcgplayer_product_id) then null
          else v_old_variant.tcgplayer_product_id
        end);
      -- The mark follows the ID: set by the price data, dropped when another ID replaces it.
      v_mark := case
        when v_from_price then true
        when v_tcgplayer is distinct from v_old_variant.tcgplayer_product_id
             and v_tcgplayer is not null then false
        else v_old_variant.tcgplayer_id_from_price
      end;
      if v_old_variant.tcgdex_card_id is distinct from p_card ->> 'tcgdex_card_id'
         or v_old_variant.tcgplayer_product_id is distinct from v_keep
         or v_old_variant.tcgplayer_id_from_price is distinct from v_mark then
        update public.variant
           set tcgdex_card_id = p_card ->> 'tcgdex_card_id', tcgplayer_product_id = v_keep,
               tcgplayer_id_from_price = v_mark
         where id = v_old_variant.id;
        if v_result = 'unchanged' then v_result := 'updated'; end if;
      end if;
    end if;
  end loop;

  return v_result;
end;
$$;
