/**
 * Reads every holding of the signed-in collector, across portfolios, with the price history the
 * dashboard chart needs (SCRUM-37). Row-level security limits the holdings to the collector's own.
 * Throws when anything cannot be read, so that a total or chart is never silently short.
 */

import { newestCheck, type PriceCheckRow, type PricePoint } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import type { Query } from "@/lib/db";
import { addDays, type DashboardHolding, HISTORY_DAYS } from "./dashboard";
import type { Cost } from "./holding";

type One<T> = T | T[] | null;
const one = <T>(value: One<T>): T | null => (Array.isArray(value) ? (value[0] ?? null) : value);

type Row = {
  quantity: number;
  cost_usd: number | string | null;
  cost_vnd: number | string | null;
  cost_currency: Currency | null;
  override_usd: number | string | null;
  override_vnd: number | string | null;
  override_currency: Currency | null;
  variant: One<{ id: number; price_check: PriceCheckRow[] | null }>;
};

type PointRow = { variant_id: number; effective_date: string; market_price_usd: number | string };

const amount = (usd: number | string | null, vnd: number | string | null, currency: Currency | null): Cost | null =>
  usd === null || vnd === null || currency === null ? null : { usd: Number(usd), vnd: Number(vnd), currency };

const toPoint = (row: PointRow): PricePoint => ({ date: row.effective_date, usd: Number(row.market_price_usd) });

const readRows = (query: Query) =>
  query<Row>(
    `select h.quantity, h.cost_usd, h.cost_vnd, h.cost_currency,
            h.override_usd, h.override_vnd, h.override_currency,
            json_build_object(
              'id', v.id,
              'price_check', (select coalesce(json_agg(json_build_object(
                                'source', c.source, 'last_checked_on', c.last_checked_on)), '[]'::json)
                                from public.price_check c where c.variant_id = v.id)
            ) as variant
       from public.holding h
       join public.variant v on v.id = h.variant_id
      order by h.id`,
  );

/** Per variant, its last price on or before `start` and every later one, oldest first. */
async function readPoints(
  query: Query,
  source: string,
  ids: number[],
  start: string,
): Promise<Map<number, PricePoint[]>> {
  const before = await query<PointRow>(
    `select distinct on (variant_id) variant_id, effective_date, market_price_usd
       from public.price_point
      where source = $1 and variant_id = any($2::bigint[]) and effective_date <= $3
      order by variant_id, effective_date desc`,
    [source, ids, start],
  );
  const after = await query<PointRow>(
    `select variant_id, effective_date, market_price_usd
       from public.price_point
      where source = $1 and variant_id = any($2::bigint[]) and effective_date > $3
      order by variant_id, effective_date`,
    [source, ids, start],
  );
  const points = new Map<number, PricePoint[]>();
  for (const row of [...before, ...after]) {
    const own = points.get(row.variant_id);
    if (own) own.push(toPoint(row));
    else points.set(row.variant_id, [toPoint(row)]);
  }
  return points;
}

/** The recorded runs of a source (SCRUM-86), or none yet. */
async function readRuns(query: Query, source: string, start: string) {
  const [first] = await query<{ data_date: string }>(
    "select data_date from public.price_run where source = $1 order by data_date limit 1",
    [source],
  );
  if (!first) return undefined;
  const recent = await query<{ data_date: string }>(
    "select data_date from public.price_run where source = $1 and data_date >= $2 order by data_date",
    [source, start],
  );
  return { since: first.data_date, dates: recent.map((run) => run.data_date) };
}

export async function listDashboardHoldings(query: Query): Promise<DashboardHolding[]> {
  const rows = (await readRows(query)).map((row) => {
    const variant = one(row.variant);
    if (!variant) throw new Error("holding without its card");
    const override = amount(row.override_usd, row.override_vnd, row.override_currency);
    // A manual price replaces the market price, so none is read for it.
    const check = override ? undefined : newestCheck(variant.price_check ?? []);
    return { row, variantId: variant.id, override, check };
  });

  const end = rows.reduce(
    (latest, { check }) => (check && check.last_checked_on > latest ? check.last_checked_on : latest),
    "",
  );
  const start = end && addDays(end, -HISTORY_DAYS);

  const bySource = new Map<string, Set<number>>();
  for (const { variantId, check } of rows) {
    if (check) bySource.set(check.source, (bySource.get(check.source) ?? new Set()).add(variantId));
  }
  // One after another: the statements share the collector's connection.
  const histories = new Map<string, { points: Map<number, PricePoint[]>; checked: Awaited<ReturnType<typeof readRuns>> }>();
  for (const [source, ids] of bySource) {
    const points = await readPoints(query, source, [...ids], start);
    histories.set(source, { points, checked: await readRuns(query, source, start) });
  }

  return rows.map(({ row, variantId, override, check }) => {
    const history = check && histories.get(check.source);
    // Points are read after the check date: a price the job saved in between is left out, so that the
    // total and the chart end on the same day.
    const points = check && history?.points.get(variantId)?.filter((p) => p.date <= check.last_checked_on);
    return {
      variantId,
      quantity: row.quantity,
      cost: amount(row.cost_usd, row.cost_vnd, row.cost_currency),
      override,
      price: check && points?.length ? { end: check.last_checked_on, points, checked: history?.checked } : null,
    };
  });
}
