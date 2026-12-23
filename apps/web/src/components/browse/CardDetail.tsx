import Link from "next/link";
import { shownRarity } from "@/lib/cards/card";
import type { CardDetailData, CardVariant } from "@/lib/browse/card";
import { formatDataDate, priceFreshness } from "@/lib/browse/freshness";
import { currentUsd } from "@/lib/browse/history";
import { setHref } from "@/lib/browse/set-href";
import type { Currency } from "@/lib/currency";
import { CONVERTED_NOTE, formatUsd, formatVnd, usdToVnd } from "@/lib/money";
import { PriceChart } from "./PriceChart";
import styles from "./browse.module.css";

const variantLabel = (v: CardVariant) => [v.finish, v.language, v.grade].filter(Boolean).join(" · ");

type Money = ((usd: number) => string) | null;

/** One variant's market price (P-04) and how current it is (P-02). `money` is null when amounts cannot be shown. */
function PriceLine({ variant, now, money }: { variant: CardVariant; now: Date; money: Money }) {
  const { checkedOn, price } = variant;
  const amount = price && money ? `${money(currentUsd(price))} · ` : "";
  return (
    <li data-testid="price-line">
      {`${variantLabel(variant)}: ${checkedOn === null ? "Insufficient data" : `${amount}Last updated ${formatDataDate(checkedOn)}`}`}
      {priceFreshness(checkedOn, now) === "stale" ? (
        <>
          {" "}
          <span className={styles.stale}>Stale</span>
        </>
      ) : null}
    </li>
  );
}

export { CONVERTED_NOTE };
export const NO_RATE_MESSAGE = "Prices in VND are unavailable right now.";

/** `vndRate` is VND for one USD today, used only with VND; null when there is no usable rate. */
type Props = { card: CardDetailData; now: Date; currency?: Currency; vndRate?: number | null };

export function CardDetail({ card, now, currency = "USD", vndRate = null }: Props) {
  const money: Money =
    currency === "USD" ? formatUsd : vndRate === null ? null : (usd) => formatVnd(usdToVnd(usd, vndRate));
  const priced = card.variants.flatMap((v) => (v.price ? [{ id: v.id, label: variantLabel(v), price: v.price }] : []));
  return (
    <article className={styles.detail}>
      {card.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- our stored copy, served as it is
        <img src={card.imageUrl} alt={card.name} className={styles.detailImage} />
      ) : (
        <span className={styles.detailImage} role="img" aria-label="No image available" />
      )}
      <div>
        <h1 className={styles.heading}>{card.name}</h1>
        <p className={styles.meta}>
          <Link href={setHref(card.set.gameSlug, card.set.code)}>{card.set.name}</Link>
        </p>
        <dl className={styles.facts}>
          {card.number ? (
            <>
              <dt>Number</dt>
              <dd>{card.number}</dd>
            </>
          ) : null}
          {shownRarity(card.rarity) ? (
            <>
              <dt>Rarity</dt>
              <dd>{card.rarity}</dd>
            </>
          ) : null}
        </dl>
        <section aria-labelledby="variants-heading">
          <h2 id="variants-heading">Variants</h2>
          {card.variants.length === 0 ? (
            <p>This card has no variants.</p>
          ) : (
            <ul className={styles.variantList}>
              {card.variants.map((v) => (
                <li key={v.id} data-testid="variant">
                  {variantLabel(v)}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="prices-heading">
          <h2 id="prices-heading">Prices</h2>
          {currency === "VND" ? <p className={styles.meta}>{CONVERTED_NOTE}</p> : null}
          {money === null ? <p>{NO_RATE_MESSAGE}</p> : null}
          {card.variants.length === 0 ? (
            <p>Insufficient data</p>
          ) : (
            <ul className={styles.variantList}>
              {card.variants.map((v) => (
                <PriceLine key={v.id} variant={v} now={now} money={money} />
              ))}
            </ul>
          )}
          {money !== null && priced.length > 0 ? (
            <PriceChart key={card.id} variants={priced} currency={currency} vndRate={vndRate ?? undefined} />
          ) : null}
        </section>
      </div>
    </article>
  );
}
