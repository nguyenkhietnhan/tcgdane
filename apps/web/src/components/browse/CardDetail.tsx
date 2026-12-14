import Link from "next/link";
import type { CardDetailData } from "@/lib/browse/card";
import { setHref } from "@/lib/browse/set-href";
import styles from "./browse.module.css";

export function CardDetail({ card }: { card: CardDetailData }) {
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
                  {[v.finish, v.language, v.grade].filter(Boolean).join(" · ")}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="prices-heading">
          <h2 id="prices-heading">Prices</h2>
          <p>Prices coming soon</p>
        </section>
      </div>
    </article>
  );
}
