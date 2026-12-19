"use client";

import { useId, useState } from "react";
import { HEIGHT, lineRuns, WIDTH } from "@/components/browse/PriceChart";
import { formatDataDate } from "@/lib/browse/freshness";
import { RANGES, type RangeKey } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { formatUsd, formatVnd } from "@/lib/money";
import type { DayValue } from "@/lib/portfolio/dashboard";
import styles from "../browse/browse.module.css";

/** `series` is in `currency`, oldest first; `from` as in the dashboard. */
type Props = { series: DayValue[]; from: string | null; currency: Currency };

/** What the cards owned now were worth over a chosen range (SCRUM-37). */
export function DashboardChart({ series, from, currency }: Props) {
  const [range, setRange] = useState<RangeKey>("1M");
  // One radio group per chart: Next keeps earlier pages in the document, hidden.
  const rangeName = useId();
  const { days } = RANGES.find((r) => r.key === range)!;
  const shown = series.slice(-(days + 1));
  const enough = from !== null && from <= shown[0].date;
  const money = currency === "VND" ? formatVnd : formatUsd;

  let summary = "";
  if (enough) {
    // Only checked days are quoted. The last day of a range is always one.
    const quoted = shown.filter((day) => day.checked);
    const first = quoted[0];
    const last = quoted[quoted.length - 1];
    const values = quoted.map((day) => day.value);
    const missed = shown.length - quoted.length;
    summary =
      `${formatDataDate(first.date)} ${money(first.value)} to ${formatDataDate(last.date)} ${money(last.value)}. ` +
      `Lowest ${money(Math.min(...values))}, highest ${money(Math.max(...values))}.`;
    if (missed > 0) summary += ` ${missed} ${missed === 1 ? "day" : "days"} in this range not checked.`;
  }

  return (
    <div className={styles.chart} data-testid="dashboard-chart">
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
        {enough ? (
          <>
            <svg className={styles.chartLine} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
              {lineRuns(
                shown.map((day) => ({ usd: day.value })),
                shown.map((day) => day.checked),
              ).map((run) =>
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
