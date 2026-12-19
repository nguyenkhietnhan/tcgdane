import Link from "next/link";
import type { Currency } from "@/lib/currency";
import { CONVERTED_NOTE, formatGain, formatUsd, formatVnd } from "@/lib/money";
import { buildDashboard, type DashboardHolding } from "@/lib/portfolio/dashboard";
import { DashboardChart } from "./DashboardChart";
import styles from "./portfolio.module.css";

export const NO_DASHBOARD_MESSAGE = "Values in VND are unavailable right now.";

type Props = {
  holdings: DashboardHolding[];
  currency: Currency;
  /** VND for one USD today, used only with VND; null when there is no usable rate. */
  vndRate: number | null;
  /** Today in UTC, "YYYY-MM-DD". */
  today: string;
};

/** Total, gain/loss and value chart over every portfolio, or how to start (SCRUM-37). */
export function Dashboard({ holdings, currency, vndRate, today }: Props) {
  return (
    <section className={`${styles.page} ${styles.dashboard}`} aria-labelledby="dashboard-title">
      <h2 id="dashboard-title">Your collection</h2>
      <Content holdings={holdings} currency={currency} vndRate={vndRate} today={today} />
    </section>
  );
}

function Content({ holdings, currency, vndRate, today }: Props) {
  // No "value" or "gain" wording here: an empty collection shows no figures (SCRUM-34).
  if (holdings.length === 0) {
    return (
      <>
        <p>Search for a card with the box at the top of the page and add your first one.</p>
        <p>
          <Link href="/sets">Browse sets</Link>
        </p>
      </>
    );
  }
  const data = buildDashboard(holdings, currency, vndRate, today);
  if (!data) return <p>{NO_DASHBOARD_MESSAGE}</p>;
  const money = currency === "VND" ? formatVnd : formatUsd;
  return (
    <>
      <p data-testid="dashboard-total">Total value: {money(data.total)}</p>
      {data.gain && <p data-testid="dashboard-gain">Total gain/loss: {formatGain(data.gain, currency)}</p>}
      {data.gain && data.included < data.holdings && (
        <p>{`Gain/loss covers ${data.included} of ${data.holdings} holdings. The others have no cost or no price.`}</p>
      )}
      {data.unpriced > 0 && (
        <p>
          {data.unpriced === 1 ? "1 holding has no price and counts" : `${data.unpriced} holdings have no price and count`}{" "}
          as zero.
        </p>
      )}
      {currency === "VND" && <p>{CONVERTED_NOTE}</p>}
      <DashboardChart series={data.series} from={data.from} currency={currency} />
    </>
  );
}
