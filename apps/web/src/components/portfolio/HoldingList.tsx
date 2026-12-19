import Link from "next/link";
import type { Currency } from "@/lib/currency";
import { CONVERTED_NOTE, formatGain, formatUsd, formatVnd } from "@/lib/money";
import { marketTotal } from "@/lib/portfolio/holding";
import type { Holding } from "@/lib/portfolio/holdings";
import { portfolioValue } from "@/lib/portfolio/value";
import { HoldingItems } from "./HoldingItems";
import styles from "./portfolio.module.css";

export const NO_TOTAL_MESSAGE = "The total in VND is unavailable right now.";

type Props = {
  portfolioId: string;
  name: string;
  holdings: Holding[];
  currency: Currency;
  /** VND for one USD today, used only with VND; null when there is no usable rate. */
  vndRate: number | null;
};

/**
 * One portfolio's holdings with their value and gain/loss (SCRUM-31, SCRUM-34). Costs show the saved
 * amounts.
 */
export function HoldingList({ portfolioId, name, holdings, currency, vndRate }: Props) {
  const { unpriced } = marketTotal(holdings);
  const worth = portfolioValue(holdings, currency, vndRate);
  const money = currency === "VND" ? formatVnd : formatUsd;
  // Text for each holding; none at all when the currency has no rate.
  const figures =
    worth &&
    Object.fromEntries(
      worth.lines.map(({ value, gain }, i) => [
        holdings[i].id,
        { value: value === null ? "—" : money(value), gain: gain && formatGain(gain, currency) },
      ]),
    );
  return (
    <section className={styles.page} aria-labelledby="portfolio-title">
      <p>
        <Link href="/portfolio">All portfolios</Link>
      </p>
      <h1 id="portfolio-title" className={styles.name}>
        {name}
      </h1>
      {holdings.length === 0 ? (
        <>
          <p>Nothing is in this portfolio yet. Open a card to add it.</p>
          <p>
            <Link href="/sets">Browse sets</Link>
          </p>
        </>
      ) : (
        <>
          <p data-testid="portfolio-total">{worth ? `Total value: ${money(worth.total)}` : NO_TOTAL_MESSAGE}</p>
          {worth?.gain && <p data-testid="portfolio-gain">Total gain/loss: {formatGain(worth.gain, currency)}</p>}
          {worth?.gain && worth.included < holdings.length && (
            <p>{`Gain/loss covers ${worth.included} of ${holdings.length} holdings. The others have no cost or no price.`}</p>
          )}
          {worth && unpriced > 0 && (
            <p>
              {unpriced === 1 ? "1 holding has no price and counts" : `${unpriced} holdings have no price and count`} as
              zero.
            </p>
          )}
          {worth && currency === "VND" && <p>{CONVERTED_NOTE}</p>}
        </>
      )}
      {/* Always mounted, so that a message stays when the last holding is gone. */}
      <HoldingItems portfolioId={portfolioId} holdings={holdings} currency={currency} figures={figures ?? undefined} />
    </section>
  );
}
