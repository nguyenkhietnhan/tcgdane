-- A collection is recorded truthfully: spec.md User Story 3 and its edge cases.
begin;
create schema if not exists extensions;
grant usage on schema extensions to public;
create extension if not exists pgtap with schema extensions;
set local search_path to public, extensions;
select no_plan();

insert into public.app_user (id, email, email_verified) values ('00000000-0000-0000-0000-00000000000a', '000a@example.com', true);
-- The sign-up trigger gives every account a profile and "Main". These tests set up
-- their own rows, so start from an empty slate. Accounts are verified (SCRUM-18).
delete from public.portfolio;
delete from public.profile;

insert into public.game (slug, name) values ('testgame', 'Test Game');
insert into public.card_set (game_id, code, name)
  select id, 'ts1', 'Test Set' from public.game where slug = 'testgame';
insert into public.product (set_id, key, type, name)
  select s.id, p.key, p.type, p.key
  from public.card_set s, (values ('card', 'card'), ('box', 'sealed')) as p (key, type)
  where s.code = 'ts1';
insert into public.variant (product_id, finish)
  select id, 'Normal' from public.product where key in ('card', 'box');
insert into public.variant (product_id, finish, grade_company, grade_value)
  select id, 'Normal', 'PSA', 10 from public.product where key = 'card';

-- 'card' (ungraded), 'box' (sealed) or 'graded'.
create function public.test_variant(kind text) returns bigint language sql as $$
  select v.id from public.variant v
  join public.product p on p.id = v.product_id
  where p.key = case when kind = 'box' then 'box' else 'card' end
    and (v.grade_company is not null) = (kind = 'graded')
    and p.set_id = (select id from public.card_set where code = 'ts1');
$$;

-- Everything below runs as the collector.
set local role authenticated;
set local app.user_id to '00000000-0000-0000-0000-00000000000a';

insert into public.portfolio (id, name) values ('10000000-0000-0000-0000-00000000000a', 'Main');

-- Scenario 1
select lives_ok(
  $$insert into public.holding (id, portfolio_id, variant_id, condition, quantity) values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-00000000000a', public.test_variant('card'), 'NM', 1)$$,
  'a holding without a cost is accepted'
);
select results_eq(
  $$select purchase_date, cost_usd, cost_vnd, cost_currency from public.holding where id = '20000000-0000-0000-0000-000000000001'$$,
  'values (current_date, null::numeric, null::numeric, null::text)',
  'its purchase date is today and it has no cost'
);

-- Scenario 2, with large dong amounts.
select lives_ok(
  $$update public.holding set
      cost_usd = 48765432109.87, cost_vnd = 1234567890123456.78, cost_currency = 'VND',
      override_usd = 12.34, override_vnd = 312500, override_currency = 'USD'
    where id = '20000000-0000-0000-0000-000000000001'$$,
  'a cost and an override price are accepted'
);
select results_eq(
  $$select cost_usd, cost_vnd, cost_currency, override_usd, override_vnd, override_currency
    from public.holding where id = '20000000-0000-0000-0000-000000000001'$$,
  $$values (48765432109.87::numeric(14,2), 1234567890123456.78::numeric(18,2), 'VND'::text,
            12.34::numeric(14,2), 312500.00::numeric(18,2), 'USD'::text)$$,
  'all amounts and currencies come back exactly'
);

-- Scenario 3: one or two of the three is not enough.
select throws_ok(
  format(
    $$insert into public.holding (portfolio_id, variant_id, condition, quantity, %1$s_usd, %1$s_vnd, %1$s_currency)
      values ('10000000-0000-0000-0000-00000000000a', public.test_variant('card'), 'NM', 1, %2$s)$$,
    amount, partial.vals
  ),
  '23514', null,
  format('%s with only %s is refused', amount, partial.present)
)
from unnest(array['cost', 'override']) as amount,
  (values
    ('1, 25000, null', 'USD and VND'),
    ('1, null, ''USD''', 'USD and currency'),
    ('null, 25000, ''VND''', 'VND and currency'),
    ('1, null, null', 'USD'),
    ('null, 25000, null', 'VND'),
    ('null, null, ''USD''', 'currency')
  ) as partial (vals, present);

select lives_ok(
  $$insert into public.holding (portfolio_id, variant_id, condition, quantity, cost_usd, cost_vnd, cost_currency)
    values ('10000000-0000-0000-0000-00000000000a', public.test_variant('card'), 'NM', 1, 0, 0, 'USD')$$,
  'a cost of zero is accepted'
);
select throws_ok(
  format('update public.holding set %I = -0.01 where id = %L', col, '20000000-0000-0000-0000-000000000001'),
  '23514', null,
  format('a negative %s is refused', col)
)
from unnest(array['cost_usd', 'cost_vnd', 'override_usd', 'override_vnd']) as col;
-- NaN counts as greater than zero in Postgres, so it needs its own rule.
select throws_ok(
  format('update public.holding set %I = %L where id = %L', col, 'NaN', '20000000-0000-0000-0000-000000000001'),
  '23514', null,
  format('a %s that is not a number is refused', col)
)
from unnest(array['cost_usd', 'cost_vnd', 'override_usd', 'override_vnd']) as col;
select throws_ok(
  format('update public.holding set %I = %L where id = %L', col, 'EUR', '20000000-0000-0000-0000-000000000001'),
  '23514', null,
  format('%s must be USD or VND', col)
)
from unnest(array['cost_currency', 'override_currency']) as col;
select throws_ok(
  format('update public.holding set quantity = %s where id = %L', q, '20000000-0000-0000-0000-000000000001'),
  '23514', null,
  format('a quantity of %s is refused', q)
)
from unnest(array[0, -1]) as q;

-- Scenario 4
select lives_ok(
  $$insert into public.holding (portfolio_id, variant_id, condition, quantity, purchase_date)
    values ('10000000-0000-0000-0000-00000000000a', public.test_variant('card'), 'LP', 1, '2026-01-15')$$,
  'the same variant can be held again'
);
select cmp_ok(
  (select count(*) from public.holding where variant_id = public.test_variant('card')),
  '=', 3::bigint,
  'each holding is kept separately'
);

-- Scenario 5
select lives_ok(
  $$insert into public.watch (variant_id) values (public.test_variant('card'))$$,
  'a variant can be watched'
);
select throws_ok(
  $$insert into public.watch (variant_id) values (public.test_variant('card'))$$,
  '23505', null,
  'it cannot be watched twice'
);

-- Conditions of an ungraded card.
select lives_ok(
  format(
    $$insert into public.holding (portfolio_id, variant_id, condition, quantity)
      values ('10000000-0000-0000-0000-00000000000a', public.test_variant('card'), %L, 1)$$, c
  ),
  format('condition %s is accepted', c)
)
from unnest(array['NM', 'LP', 'MP', 'HP', 'DMG']) as c;
select throws_ok(
  $$insert into public.holding (portfolio_id, variant_id, condition, quantity)
    values ('10000000-0000-0000-0000-00000000000a', public.test_variant('card'), 'MINT', 1)$$,
  '23514', null,
  'any other condition is refused'
);
select throws_ok(
  $$insert into public.holding (portfolio_id, variant_id, quantity)
    values ('10000000-0000-0000-0000-00000000000a', public.test_variant('card'), 1)$$,
  '23514', null,
  'an ungraded card needs a condition'
);
select throws_ok(
  $$update public.holding set condition = null where id = '20000000-0000-0000-0000-000000000001'$$,
  '23514', null,
  'an ungraded card cannot lose its condition'
);

-- Sealed products and graded cards have none.
select lives_ok(
  $$insert into public.holding (id, portfolio_id, variant_id, quantity)
    values ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-00000000000a', public.test_variant('box'), 1)$$,
  'a sealed product is held without a condition'
);
select lives_ok(
  $$insert into public.holding (id, portfolio_id, variant_id, quantity)
    values ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-00000000000a', public.test_variant('graded'), 1)$$,
  'a graded card is held without a condition'
);
select throws_ok(
  format(
    $$insert into public.holding (portfolio_id, variant_id, condition, quantity)
      values ('10000000-0000-0000-0000-00000000000a', public.test_variant(%L), 'NM', 1)$$, kind
  ),
  '23514', null,
  format('a condition on a new %s holding is refused', kind)
)
from unnest(array['box', 'graded']) as kind;
select throws_ok(
  format('update public.holding set condition = %L where id = %L', 'NM', id),
  '23514', null,
  format('a condition cannot be added to a %s holding', kind)
)
from (values
  ('20000000-0000-0000-0000-000000000002', 'box'),
  ('20000000-0000-0000-0000-000000000003', 'graded')
) as h (id, kind);
select throws_ok(
  $$update public.holding set variant_id = public.test_variant('box') where id = '20000000-0000-0000-0000-000000000001'$$,
  '23514', null,
  'a holding with a condition cannot be switched to a sealed product'
);
select throws_ok(
  $$update public.holding set variant_id = public.test_variant('card') where id = '20000000-0000-0000-0000-000000000002'$$,
  '23514', null,
  'a holding without a condition cannot be switched to an ungraded card'
);

-- A catalog correction turns the card into a sealed product. Holdings made
-- before it keep their condition and can still be edited.
reset role;
update public.product set type = 'sealed' where key = 'card';
set local role authenticated;

select lives_ok(
  $$update public.holding set quantity = 2 where id = '20000000-0000-0000-0000-000000000001'$$,
  'after a catalog correction the quantity can still be changed'
);
select lives_ok(
  $$update public.holding set cost_usd = 1, cost_vnd = 25000, cost_currency = 'USD' where id = '20000000-0000-0000-0000-000000000001'$$,
  'so can the cost'
);
select throws_ok(
  $$update public.holding set condition = 'LP' where id = '20000000-0000-0000-0000-000000000001'$$,
  '23514', null,
  'a new condition is still checked against the corrected catalog'
);
select lives_ok(
  $$update public.holding set condition = null where id = '20000000-0000-0000-0000-000000000001'$$,
  'the outdated condition can be removed'
);

select * from finish();
rollback;
