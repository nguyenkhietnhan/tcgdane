import Link from "next/link";
import type { Currency } from "@/lib/currency";
import { CONVERTED_NOTE, formatGain, formatUsd, formatVnd } from "@/lib/money";
import { buildDashboard, type DashboardHolding } from "@/lib/portfolio/dashboard";

export const NO_TOTALS_MESSAGE = "Values in VND are unavailable right now.";

type Props = {
  holdings: DashboardHolding[];
  currency: Currency;
  /** VND for one USD today, used only with VND; null when there is no usable rate. */
  vndRate: number | null;
  /** Today in UTC, "YYYY-MM-DD". */
  today: string;
};

/** A signed-in collector's total value and gain/loss, by the portfolio's rules (SCRUM-140). */
export function HomeTotals({ holdings, currency, vndRate, today }: Props) {
  const data = holdings.length === 0 ? null : buildDashboard(holdings, currency, vndRate, today);
  const money = currency === "VND" ? formatVnd : formatUsd;
  return (
    <section aria-label="Your totals" className="flex flex-col gap-2 rounded-panel border border-line-panel p-4">
      {holdings.length === 0 ? (
        <p className="text-sm text-ink-muted">Your collection is empty. Search for a card and add your first one.</p>
      ) : !data ? (
        <p className="text-sm text-ink-muted">{NO_TOTALS_MESSAGE}</p>
      ) : (
        <>
          <dl className="flex flex-wrap gap-x-10 gap-y-3">
            <div>
              <dt className="text-xs text-ink-muted">Total value</dt>
              <dd className="text-2xl font-semibold" data-testid="home-total">
                {money(data.total)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">Profit/loss</dt>
              <dd className="text-2xl font-semibold" data-testid="home-gain">
                {data.gain ? formatGain(data.gain, currency) : "\u2014"}
              </dd>
            </div>
          </dl>
          {data.gain && data.included < data.holdings ? (
            <p className="text-xs text-ink-muted">{`Profit/loss covers ${data.included} of ${data.holdings} holdings. The others have no cost or no price.`}</p>
          ) : null}
          {data.unpriced > 0 ? (
            <p className="text-xs text-ink-muted">Holdings without a price count as zero ({data.unpriced}).</p>
          ) : null}
          {currency === "VND" ? <p className="text-xs text-ink-muted">{CONVERTED_NOTE}</p> : null}
        </>
      )}
      <Link href="/portfolio" className="text-sm underline">
        Go to Portfolio
      </Link>
    </section>
  );
}
