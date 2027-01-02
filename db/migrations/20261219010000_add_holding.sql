-- SCRUM-31: add a holding, or raise the quantity of a matching one (D19), in one step.
-- Contract: specs/SCRUM-31-add-holding/contracts/add-holding.md

-- Runs with the caller's rights: row-level security decides what it sees and writes.
create function public.add_holding(
  p_portfolio_id uuid,
  p_variant_id bigint,
  p_condition text,
  p_quantity integer,
  p_purchase_date date,
  p_cost_usd numeric,
  p_cost_vnd numeric,
  p_cost_currency text
) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_id uuid;
  v_quantity integer;
begin
  if p_quantity is null or p_quantity < 1 or p_quantity > 100000 then
    return jsonb_build_object('status', 'too_many');
  end if;

  -- Adds into one portfolio take turns, so two saves at once cannot make two matching rows.
  -- It also waits for delete_portfolio, which locks the row "for update".
  perform 1 from public.portfolio p where p.id = p_portfolio_id for no key update;
  if not found then
    -- The lock also applies the update policy, which an unverified collector does not pass.
    if exists (select 1 from public.portfolio p where p.id = p_portfolio_id) then
      return jsonb_build_object('status', 'refused');
    end if;
    return jsonb_build_object('status', 'gone');
  end if;

  -- A statement of its own, so it sees what was committed while we waited for the lock.
  select h.id, h.quantity into v_id, v_quantity
  from public.holding h
  where h.portfolio_id = p_portfolio_id
    and h.variant_id = p_variant_id
    and h.condition is not distinct from p_condition
    and h.purchase_date = p_purchase_date
    and h.override_currency is null
    and h.cost_currency is not distinct from p_cost_currency
    and (p_cost_currency is distinct from 'USD' or h.cost_usd = p_cost_usd)
    and (p_cost_currency is distinct from 'VND' or h.cost_vnd = p_cost_vnd)
  order by h.created_at, h.id
  limit 1
  for update;

  if v_id is not null then
    if v_quantity + p_quantity > 100000 then
      return jsonb_build_object('status', 'too_many');
    end if;
    update public.holding h set quantity = h.quantity + p_quantity where h.id = v_id;
    return jsonb_build_object('status', 'merged', 'quantity', v_quantity + p_quantity);
  end if;

  insert into public.holding
    (portfolio_id, variant_id, condition, quantity, purchase_date, cost_usd, cost_vnd, cost_currency)
  values
    (p_portfolio_id, p_variant_id, p_condition, p_quantity, p_purchase_date,
     p_cost_usd, p_cost_vnd, p_cost_currency);
  return jsonb_build_object('status', 'added', 'quantity', p_quantity);
end;
$$;

revoke all on function public.add_holding(uuid, bigint, text, integer, date, numeric, numeric, text)
  from public, anon, authenticated;
grant execute on function public.add_holding(uuid, bigint, text, integer, date, numeric, numeric, text)
  to authenticated;
