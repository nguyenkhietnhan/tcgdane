import Link from "next/link";
import type { SetSummary } from "@/lib/browse/queries";
import { setHref } from "@/lib/browse/set-href";
import styles from "./browse.module.css";

export function SetList({ sets }: { sets: SetSummary[] }) {
  return (
    <ul className={styles.setList}>
      {sets.map((set) => (
        <li key={`${set.gameSlug}/${set.code}`}>
          <Link href={setHref(set.gameSlug, set.code)} className={styles.setLink}>
            <span className={styles.setName}>{set.name}</span>
            <span className={styles.meta}>
              {set.releaseDate ? `${set.releaseDate} · ` : ""}
              {set.cardCount} {set.cardCount === 1 ? "card" : "cards"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
