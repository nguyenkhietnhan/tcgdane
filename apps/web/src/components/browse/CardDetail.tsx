import Link from "next/link";
import type { CardDetailData, CardVariant } from "@/lib/browse/card";
import { formatDataDate, priceFreshness } from "@/lib/browse/freshness";
import { setHref } from "@/lib/browse/set-href";
import styles from "./browse.module.css";

const variantLabel = (v: CardVariant) => [v.finish, v.language, v.grade].filter(Boolean).join(" · ");

/** One variant's price freshness (P-02). Amounts and charts come with P-04. */
function PriceLine({ variant, now }: { variant: CardVariant; now: Date }) {
  const { checkedOn } = variant;
  return (
    <li data-testid="price-line">
      {`${variantLabel(variant)}: ${checkedOn === null ? "Insufficient data" : `Last updated ${formatDataDate(checkedOn)}`}`}
      {priceFreshness(checkedOn, now) === "stale" ? (
        <>
          {" "}
          <span className={styles.stale}>Stale</span>
        </>
      ) : null}
    </li>
  );
}

export function CardDetail({ card, now }: { card: CardDetailData; now: Date }) {
  return (
    <article className={styles.detail}>
      {card.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote catalog image, no loader configured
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
          {card.rarity ? (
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
          {card.variants.length === 0 ? (
            <p>Insufficient data</p>
          ) : (
            <ul className={styles.variantList}>
              {card.variants.map((v) => (
                <PriceLine key={v.id} variant={v} now={now} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </article>
  );
}
