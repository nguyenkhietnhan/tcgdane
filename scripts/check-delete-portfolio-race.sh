#!/usr/bin/env bash
# SCRUM-87: delete_portfolio while a second session writes a holding. pgTAP has one session, so this
# runs psql twice in the local database container (needs `npm run db:up`), on a throwaway database
# built from db/migrations (SCRUM-132).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DB=tcgdane_race
USER_ID='00000000-0000-0000-0000-000000870001'
TARGET='10000000-0000-0000-0000-000000870001'
OTHER='10000000-0000-0000-0000-000000870002'
CLAIMS="set role authenticated; set app.user_id to '$USER_ID';"
VARIANT="(select v.id from public.variant v join public.product p on p.id = v.product_id where p.key = 'race87')"
ADD="insert into public.holding (portfolio_id, variant_id, quantity) values ('$TARGET', $VARIANT, 1);"
MOVE="update public.holding set portfolio_id = '$TARGET' where portfolio_id = '$OTHER';"
DELETE="select public.delete_portfolio('$TARGET', 0) ->> 'status';"

sql() { (cd "$ROOT" && docker compose exec -T db psql -U postgres -d "$DB" -v ON_ERROR_STOP=1 -qtA "$@"); }
throwaway() { (cd "$ROOT" && node --env-file-if-exists=.env apps/web/scripts/e2e-db.ts "$1" "$DB"); }

cleanup() {
  sql >/dev/null <<SQL
delete from public.app_user where id = '$USER_ID';
delete from public.variant where id in $VARIANT;
delete from public.product where key = 'race87';
delete from public.card_set where code = 'race87';
delete from public.game where slug = 'race87';
SQL
}
trap 'throwaway drop' EXIT
throwaway create

reset_rows() {
  cleanup
  sql >/dev/null <<SQL
insert into public.app_user (id, email, email_verified) values ('$USER_ID', 'race@example.com', true);
insert into public.portfolio (id, user_id, name) values ('$TARGET', '$USER_ID', 'Race'), ('$OTHER', '$USER_ID', 'Other');
insert into public.game (slug, name) values ('race87', 'Race');
insert into public.card_set (game_id, code, name) select id, 'race87', 'Race' from public.game where slug = 'race87';
insert into public.product (set_id, key, type, name) select id, 'race87', 'sealed', 'Box' from public.card_set where code = 'race87';
insert into public.variant (product_id, finish) select id, 'Normal' from public.product where key = 'race87';
SQL
}

# Runs $1 in an open transaction for 3 seconds, and $2 from a second session in the meantime.
race() {
  local first="$1" second="$2"
  sql >/dev/null <<SQL &
$CLAIMS
begin;
$first
select pg_sleep(3);
commit;
SQL
  local holder=$!
  # Start the second session only once the first one has done its write and is asleep.
  local asleep=0
  for _ in $(seq 50); do
    asleep="$(sql -c "select count(*) from pg_stat_activity where wait_event = 'PgSleep' and query like '%pg_sleep(3)%'")"
    [ "$asleep" != 0 ] && break
    sleep 0.1
  done
  # Without the overlap the checks below would prove nothing.
  [ "$asleep" != 0 ] || { echo "FAIL the first session was never seen holding its transaction open"; exit 1; }
  RESULT="$(sql 2>&1 <<SQL || true
$CLAIMS
$second
SQL
)"
  wait "$holder"
}

check() {
  if [[ "$2" == *"$3"* ]]; then echo "ok   $1"; else echo "FAIL $1: expected '$3', got '$2'"; exit 1; fi
}

left() {
  sql -c "select (select count(*) from public.portfolio where id = '$TARGET') || ' ' || (select count(*) from public.holding where portfolio_id = '$TARGET')"
}

reset_rows
race "$ADD" "$DELETE"
check "a delete during an insert asks again" "$RESULT" confirm
check "the portfolio and the new holding stay" "$(left)" "1 1"

reset_rows
sql -c "insert into public.holding (portfolio_id, variant_id, quantity) values ('$OTHER', $VARIANT, 1)" >/dev/null
race "$MOVE" "$DELETE"
check "a delete during a move asks again" "$RESULT" confirm
check "the portfolio and the moved holding stay" "$(left)" "1 1"

reset_rows
race "$DELETE" "$ADD"
check "an insert during a delete is refused" "$RESULT" "holding_portfolio_id_fkey"
check "the portfolio is gone and holds nothing" "$(left)" "0 0"

echo "All race checks passed"
