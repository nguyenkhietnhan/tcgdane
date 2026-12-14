import Link from "next/link";
import type { SetCard } from "@/lib/browse/queries";
import styles from "./browse.module.css";

export function CardGrid({ cards }: { cards: SetCard[] }) {
  return (
    <ul className={styles.cardGrid}>
      {cards.map((card) => (
        <li key={card.id}>
          <Link href={`/cards/${card.id}`} className={styles.cardLink}>
            {card.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- remote catalog image, no loader configured
              <img src={card.imageUrl} alt={card.name} loading="lazy" className={styles.cardImage} />
            ) : (
              <span className={styles.cardImage} aria-hidden="true" />
            )}
            <span className={styles.cardName}>{card.name}</span>
            <span className={styles.meta}>
              {[card.number ? `#${card.number}` : null, card.rarity].filter(Boolean).join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
