import Link from "next/link";
import type { Currency } from "@/lib/currency";
import { CONVERTED_NOTE, formatUsd, formatVnd, usdToVnd } from "@/lib/money";
import { marketTotal } from "@/lib/portfolio/holding";
import type { Holding } from "@/lib/portfolio/holdings";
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

/** One portfolio's total market value and holdings (SCRUM-31). Costs show the saved amounts. */
export function HoldingList({ portfolioId, name, holdings, currency, vndRate }: Props) {
  const { usd, unpriced } = marketTotal(holdings);
  const total =
    currency === "USD" ? formatUsd(usd) : vndRate === null ? null : formatVnd(usdToVnd(usd, vndRate));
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
          <p data-testid="portfolio-total">{total === null ? NO_TOTAL_MESSAGE : `Total value: ${total}`}</p>
          {unpriced > 0 && (
            <p>
              {unpriced === 1 ? "1 holding has no price and counts" : `${unpriced} holdings have no price and count`} as
              zero.
            </p>
          )}
          {currency === "VND" && <p>{CONVERTED_NOTE}</p>}
        </>
      )}
      {/* Always mounted, so that a message stays when the last holding is gone. */}
      <HoldingItems portfolioId={portfolioId} holdings={holdings} currency={currency} />
    </section>
  );
}
