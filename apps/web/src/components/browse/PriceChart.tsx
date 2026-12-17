"use client";

import { useId, useState } from "react";
import { formatDataDate } from "@/lib/browse/freshness";
import { dailySeries, type PricePoint, RANGES, type RangeKey, type VariantPrice } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { formatUsd, formatVnd, usdToVnd } from "@/lib/money";
import styles from "./browse.module.css";

export type ChartVariant = { id: number; label: string; price: VariantPrice };

/** `vndRate` is used only with VND: VND for one USD, the same for every value. */
type Props = { variants: ChartVariant[]; currency: Currency; vndRate?: number };

const WIDTH = 600;
const HEIGHT = 200;
const PAD = 8;

/** The line as SVG points. A range with one level price runs through the middle. */
function linePoints(series: PricePoint[]): string {
  const values = series.map((p) => p.usd);
  const min = Math.min(...values);
  const span = Math.max(...values) - min;
  return values
    .map((value, i) => {
      const x = PAD + (i * (WIDTH - 2 * PAD)) / (values.length - 1);
      const y = span === 0 ? HEIGHT / 2 : HEIGHT - PAD - ((value - min) * (HEIGHT - 2 * PAD)) / span;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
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

  let summary = "";
  if (series) {
    const first = series[0];
    const last = series[series.length - 1];
    const values = series.map((p) => p.usd);
    summary =
      `${variant.label}, ${formatDataDate(first.date)} ${money(first.usd)} to ${formatDataDate(last.date)} ${money(last.usd)}. ` +
      `Lowest ${money(Math.min(...values))}, highest ${money(Math.max(...values))}.`;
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
              <polyline points={linePoints(series)} fill="none" stroke="currentColor" strokeWidth="2" />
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
