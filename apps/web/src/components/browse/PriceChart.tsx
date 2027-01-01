"use client";

import { type KeyboardEvent, type PointerEvent, useId, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { formatDataDate } from "@/lib/browse/freshness";
import {
  CARD_RANGES,
  type CardRangeKey,
  chartSeries,
  checkedDays,
  type PricePoint,
  type VariantPrice,
} from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { formatUsd, formatVnd, usdToVnd } from "@/lib/money";

export const WIDTH = 600;
export const HEIGHT = 200;
const PAD = 8;

const xOf = (i: number, length: number) => (length === 1 ? WIDTH / 2 : PAD + (i * (WIDTH - 2 * PAD)) / (length - 1));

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
    const x = xOf(i, series.length);
    const y = span === 0 ? HEIGHT / 2 : HEIGHT - PAD - ((day.usd - min) * (HEIGHT - 2 * PAD)) / span;
    if (i === 0 || !checked[i - 1]) runs.push([]);
    runs[runs.length - 1].push([x.toFixed(1), y.toFixed(1)]);
  });
  return runs;
}

/** The day nearest to a place `fraction` of the way across the drawing. */
export function dayAt(fraction: number, length: number): number {
  const i = Math.round(((fraction * WIDTH - PAD) / (WIDTH - 2 * PAD)) * (length - 1));
  return Math.min(length - 1, Math.max(0, i));
}

type Money = (usd: number) => string;

/** The line, and the date and price of the day under the pointer or picked with the arrow keys. */
function Plot({ series, checked, money }: { series: PricePoint[]; checked: boolean[]; money: Money }) {
  const [active, setActive] = useState<number>();
  const last = series.length - 1;
  const shown = active ?? last;
  const day = series[shown];
  const text = `${formatDataDate(day.date)}: ${checked[shown] ? money(day.usd) : "not checked"}`;

  function point(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width > 0) setActive(dayAt((event.clientX - box.left) / box.width, series.length));
  }

  function key(event: KeyboardEvent) {
    const next = { ArrowLeft: shown - 1, ArrowDown: shown - 1, ArrowRight: shown + 1, ArrowUp: shown + 1, Home: 0, End: last }[
      event.key
    ];
    if (next === undefined) return;
    event.preventDefault();
    setActive(Math.min(last, Math.max(0, next)));
  }

  return (
    <>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Price on a day"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={shown}
        aria-valuetext={text}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setActive(undefined);
        }}
        onKeyDown={key}
        onBlur={() => setActive(undefined)}
        className="cursor-crosshair touch-pan-y rounded-tile border border-line-panel text-primary"
      >
        <svg className="block w-full" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
          {active !== undefined ? (
            <line
              x1={xOf(active, series.length)}
              x2={xOf(active, series.length)}
              y1="0"
              y2={HEIGHT}
              stroke="var(--line)"
              strokeWidth="1"
            />
          ) : null}
          {lineRuns(series, checked).map((run) =>
            run.length > 1 ? (
              <polyline key={run[0][0]} points={run.map((p) => p.join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth="2" />
            ) : (
              <circle key={run[0][0]} cx={run[0][0]} cy={run[0][1]} r="3" fill="currentColor" />
            ),
          )}
        </svg>
      </div>
      {/* Kept in place when empty, so the summary below does not jump. */}
      <p data-testid="chart-readout" className="min-h-5 text-sm font-semibold tabular-nums">
        {active === undefined ? "" : text}
      </p>
    </>
  );
}

/** `vndRate` is used only with VND: VND for one USD, the same for every value. */
type Props = { label: string; price: VariantPrice; releaseDate: string | null; currency: Currency; vndRate?: number };

/** The price history of one variant (P-04, SCRUM-138). */
export function PriceChart({ label, price, releaseDate, currency, vndRate }: Props) {
  const [range, setRange] = useState<CardRangeKey>("1M");
  // One radio group per chart: Next keeps earlier card pages in the document, hidden.
  const rangeName = useId();
  const { days } = CARD_RANGES.find((r) => r.key === range)!;
  const series = chartSeries(price, days, releaseDate);
  const money: Money = (usd) => (currency === "VND" && vndRate ? formatVnd(usdToVnd(usd, vndRate)) : formatUsd(usd));

  const checked = series ? checkedDays(price, series) : [];
  let summary = "";
  if (series) {
    // Only checked days are quoted. The last day of a range is always one.
    const quoted = series.filter((_, i) => checked[i]);
    const first = quoted[0];
    const last = quoted[quoted.length - 1];
    const values = quoted.map((p) => p.usd);
    const missed = series.length - quoted.length;
    summary =
      `${label}, ${formatDataDate(first.date)} ${money(first.usd)} to ${formatDataDate(last.date)} ${money(last.usd)}. ` +
      `Lowest ${money(Math.min(...values))}, highest ${money(Math.max(...values))}.`;
    if (missed > 0) summary += ` ${missed} ${missed === 1 ? "day" : "days"} in this range not checked.`;
  }

  return (
    <section className="flex flex-col gap-2" data-testid="price-chart" aria-labelledby={`${rangeName}-title`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id={`${rangeName}-title`} className="text-lg font-semibold">
          Price history
        </h2>
        <SegmentedControl
          label="Range"
          name={rangeName}
          options={CARD_RANGES.map((r) => ({ value: r.key, label: r.key }))}
          value={range}
          onChange={setRange}
        />
      </div>
      {series ? (
        <>
          <Plot key={`${label}-${range}`} series={series} checked={checked} money={money} />
          <p data-testid="chart-summary" aria-live="polite" className="text-sm text-ink-muted">
            {summary}
          </p>
        </>
      ) : (
        <p data-testid="chart-summary" aria-live="polite">
          not enough history
        </p>
      )}
    </section>
  );
}
