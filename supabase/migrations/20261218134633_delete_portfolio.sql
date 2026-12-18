-- SCRUM-87: check the holding count and delete a portfolio in one step, so that a holding saved
-- at the same moment is never removed without its owner's confirmation.
-- Contract: specs/SCRUM-87-delete-portfolio-atomic/contracts/delete-portfolio.md

-- Runs with the caller's rights: row-level security decides what it sees and deletes.
create function public.delete_portfolio(p_id uuid, p_confirmed integer) returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  v_is_default boolean;
  v_holdings bigint;
begin
  -- A holding added or moved here takes "for key share" on this row for its foreign key, which
  -- conflicts with "for update": writers in flight are waited for, later ones wait for us.
  select p.is_default into v_is_default from public.portfolio p where p.id = p_id for update;
  if not found then
    -- "for update" also applies the update policy, which an unverified collector does not pass.
    select p.is_default into v_is_default from public.portfolio p where p.id = p_id;
    if not found then
      return jsonb_build_object('status', 'gone');
    end if;
    return jsonb_build_object('status', case when v_is_default then 'default' else 'refused' end);
  end if;
  if v_is_default then
    return jsonb_build_object('status', 'default');
  end if;

  -- A statement of its own, so it sees what was committed while we waited for the lock.
  select count(*) into v_holdings from public.holding h where h.portfolio_id = p_id;
  if v_holdings > greatest(coalesce(p_confirmed, 0), 0) then
    return jsonb_build_object('status', 'confirm', 'holdings', v_holdings);
  end if;

  delete from public.portfolio p where p.id = p_id;
  if not found then
    return jsonb_build_object('status', 'refused');
  end if;
  return jsonb_build_object('status', 'deleted');
end;
$$;

revoke all on function public.delete_portfolio(uuid, integer) from public, anon, authenticated;
grant execute on function public.delete_portfolio(uuid, integer) to authenticated;
