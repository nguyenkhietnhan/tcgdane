/**
 * Reads every holding of the signed-in collector, across portfolios, with the price history the
 * dashboard chart needs (SCRUM-37). Row-level security limits the holdings to the collector's own.
 * Throws when anything cannot be read, so that a total or chart is never silently short.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { newestCheck, type PriceCheckRow, type PricePoint } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { addDays, type DashboardHolding, HISTORY_DAYS } from "./dashboard";
import type { Cost } from "./holding";

/** The most rows one read returns (`max_rows`). */
const PAGE = 1000;
/** Variant ids in one price read, so that the address stays short. */
const BATCH = 200;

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

type PointRow = { effective_date: string; market_price_usd: number | string };

const amount = (usd: number | string | null, vnd: number | string | null, currency: Currency | null): Cost | null =>
  usd === null || vnd === null || currency === null ? null : { usd: Number(usd), vnd: Number(vnd), currency };

const toPoint = (row: PointRow): PricePoint => ({ date: row.effective_date, usd: Number(row.market_price_usd) });

async function readRows(supabase: SupabaseClient): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("holding")
      .select(
        "quantity, cost_usd, cost_vnd, cost_currency, override_usd, override_vnd, override_currency, variant(id, price_check(source, last_checked_on))",
      )
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`holding read failed (${error.code})`);
    rows.push(...(data as unknown as Row[]));
    if (data.length < PAGE) return rows;
  }
}

/** Per variant, its last price on or before `start` and every later one, oldest first. */
async function readPoints(
  supabase: SupabaseClient,
  source: string,
  ids: number[],
  start: string,
): Promise<Map<number, PricePoint[]>> {
  const points = new Map<number, PricePoint[]>();
  const add = (id: number, point: PricePoint) => {
    const own = points.get(id);
    if (own) own.push(point);
    else points.set(id, [point]);
  };
  for (let first = 0; first < ids.length; first += BATCH) {
    const batch = ids.slice(first, first + BATCH);
    const before = await supabase
      .from("variant")
      .select("id, price_point(effective_date, market_price_usd)")
      .in("id", batch)
      .eq("price_point.source", source)
      .lte("price_point.effective_date", start)
      .order("effective_date", { referencedTable: "price_point", ascending: false })
      .limit(1, { referencedTable: "price_point" });
    if (before.error) throw new Error(`price read failed (${before.error.code})`);
    for (const row of before.data as { id: number; price_point: PointRow[] | null }[]) {
      const point = row.price_point?.[0];
      if (point) add(row.id, toPoint(point));
    }
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase
        .from("price_point")
        .select("variant_id, effective_date, market_price_usd")
        .eq("source", source)
        .in("variant_id", batch)
        .gt("effective_date", start)
        .order("variant_id")
        .order("effective_date")
        .range(from, from + PAGE - 1);
      if (error) throw new Error(`price read failed (${error.code})`);
      for (const row of data as (PointRow & { variant_id: number })[]) add(row.variant_id, toPoint(row));
      if (data.length < PAGE) break;
    }
  }
  return points;
}

/** The recorded runs of a source (SCRUM-86); none while the database has no such table. */
async function readRuns(supabase: SupabaseClient, source: string, start: string) {
  const runs = () => supabase.from("price_run").select("data_date").eq("source", source);
  const [first, recent] = await Promise.all([
    runs().order("data_date").limit(1),
    runs().gte("data_date", start).order("data_date"),
  ]);
  for (const { error } of [first, recent]) {
    // PGRST205: the table is not there yet. Any other failure is a real one.
    if (error && error.code !== "PGRST205") throw new Error(`price run read failed (${error.code})`);
  }
  const since = (first.data as { data_date: string }[] | null)?.[0]?.data_date;
  if (!since) return undefined;
  return { since, dates: ((recent.data ?? []) as { data_date: string }[]).map((r) => r.data_date) };
}

export async function listDashboardHoldings(supabase: SupabaseClient): Promise<DashboardHolding[]> {
  const rows = (await readRows(supabase)).map((row) => {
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
  const histories = new Map(
    await Promise.all(
      [...bySource].map(async ([source, ids]) => {
        const [points, checked] = await Promise.all([
          readPoints(supabase, source, [...ids], start),
          readRuns(supabase, source, start),
        ]);
        return [source, { points, checked }] as const;
      }),
    ),
  );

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
