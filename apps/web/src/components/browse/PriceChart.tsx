"use client";

import { useId, useState } from "react";
import { formatDataDate } from "@/lib/browse/freshness";
import { checkedDays, dailySeries, type PricePoint, RANGES, type RangeKey, type VariantPrice } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { formatUsd, formatVnd, usdToVnd } from "@/lib/money";
import styles from "./browse.module.css";

export type ChartVariant = { id: number; label: string; price: VariantPrice };

/** `vndRate` is used only with VND: VND for one USD, the same for every value. */
type Props = { variants: ChartVariant[]; currency: Currency; vndRate?: number };

export const WIDTH = 600;
export const HEIGHT = 200;
const PAD = 8;

/**
 * The line as runs of checked days, each a list of [x, y]; unchecked days are left out (SCRUM-86).
 * A range with one level price runs through the middle.
 */
export function lineRuns(series: Pick<PricePoint, "usd">[], checked: boolean[]): [string, string][][] {
  const values = series.filter((_, i) => checked[i]).map((p) => p.usd);
  const min = Math.min(...values);
  const span = Math.max(...values) - min;
  const runs: [string, string][][] = [];
  series.forEach((day, i) => {
    if (!checked[i]) return;
    const x = PAD + (i * (WIDTH - 2 * PAD)) / (series.length - 1);
    const y = span === 0 ? HEIGHT / 2 : HEIGHT - PAD - ((day.usd - min) * (HEIGHT - 2 * PAD)) / span;
    if (i === 0 || !checked[i - 1]) runs.push([]);
    runs[runs.length - 1].push([x.toFixed(1), y.toFixed(1)]);
  });
  return runs;
}

/** The price history of one variant at a time (P-04). `variants` holds at least one. */
export function PriceChart({ variants, currency, vndRate }: Props) {
  const [variantId, setVariantId] = useState(variants[0].id);
  const [range, setRange] = useState<RangeKey>("1M");
  // One radio group per chart: Next keeps earlier card pages in the document, hidden.
  const rangeName = useId();
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const { days } = RANGES.find((r) => r.key === range)!;
  const series = dailySeries(variant.price, days);
  const money = (usd: number) =>
    currency === "VND" && vndRate ? formatVnd(usdToVnd(usd, vndRate)) : formatUsd(usd);

  const checked = series ? checkedDays(variant.price, series) : [];
  let summary = "";
  if (series) {
    // Only checked days are quoted. The last day of a range is always one.
    const quoted = series.filter((_, i) => checked[i]);
    const first = quoted[0];
    const last = quoted[quoted.length - 1];
    const values = quoted.map((p) => p.usd);
    const missed = series.length - quoted.length;
    summary =
      `${variant.label}, ${formatDataDate(first.date)} ${money(first.usd)} to ${formatDataDate(last.date)} ${money(last.usd)}. ` +
      `Lowest ${money(Math.min(...values))}, highest ${money(Math.max(...values))}.`;
    if (missed > 0) summary += ` ${missed} ${missed === 1 ? "day" : "days"} in this range not checked.`;
  }

  return (
    <div className={styles.chart} data-testid="price-chart">
      <h3>Price history</h3>
      <label>
        Variant{" "}
        <select value={variant.id} onChange={(e) => setVariantId(Number(e.target.value))}>
          {variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      <fieldset className={styles.ranges}>
        <legend>Range</legend>
        {RANGES.map((r) => (
          <label key={r.key}>
            <input type="radio" name={rangeName} value={r.key} checked={r.key === range} onChange={() => setRange(r.key)} />{" "}
            {r.key}
          </label>
        ))}
      </fieldset>
      <div aria-live="polite">
        {series ? (
          <>
            <svg className={styles.chartLine} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
              {lineRuns(series, checked).map((run) =>
                run.length > 1 ? (
                  <polyline key={run[0][0]} points={run.map((point) => point.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" />
                ) : (
                  <circle key={run[0][0]} cx={run[0][0]} cy={run[0][1]} r="3" fill="currentColor" />
                ),
              )}
            </svg>
            <p className={styles.meta}>{summary}</p>
          </>
        ) : (
          <p>not enough history</p>
        )}
      </div>
    </div>
  );
}
