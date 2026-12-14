import Link from "next/link";
import type { SearchResult } from "@/lib/search/query";
import styles from "./search.module.css";

export type PanelView =
  | { kind: "recent"; recent: string[] }
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "empty" }
  | { kind: "results"; results: SearchResult[] };

type Props = {
  view: PanelView;
  onPick: (term: string) => void;
  onOpenResult: () => void;
  onLeave: () => void;
  onClear: () => void;
  onRetry: () => void;
};

/** What sits under the search box. Shows one state; the state is decided by SearchBox. */
export function SearchPanel({ view, onPick, onOpenResult, onLeave, onClear, onRetry }: Props) {
  switch (view.kind) {
    case "recent":
      return view.recent.length === 0 ? (
        <p className={styles.note}>No recent searches yet. Type at least 2 characters to search.</p>
      ) : (
        <div>
          <div className={styles.recentHeader}>
            <span>Recent searches</span>
            <button type="button" className={styles.linkButton} onClick={onClear}>
              Clear
            </button>
          </div>
          <ul className={styles.list}>
            {view.recent.map((term) => (
              <li key={term}>
                <button type="button" className={styles.recentItem} onClick={() => onPick(term)}>
                  {term}
                </button>
              </li>
            ))}
          </ul>
        </div>
      );
    case "loading":
      return (
        <ul className={styles.list} role="status" aria-label="Loading results">
          {[0, 1, 2].map((i) => (
            <li key={i} className={styles.skeletonRow} data-testid="loading-row" />
          ))}
        </ul>
      );
    case "error":
      return (
        <div className={styles.note} role="alert">
          <p>Search is not available right now.</p>
          <button type="button" className={styles.linkButton} onClick={onRetry}>
            Try again
          </button>
        </div>
      );
    case "empty":
      return (
        <div className={styles.note}>
          <p>No cards found. Try a shorter name or check the spelling.</p>
          <Link href="/sets" onClick={onLeave}>
            Browse sets
          </Link>
        </div>
      );
    case "results":
      return (
        <ul className={styles.list}>
          {view.results.map((card) => (
            <li key={card.id}>
              <Link href={`/cards/${card.id}`} className={styles.row} data-testid="search-result" onClick={onOpenResult}>
                {card.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- catalog images come from the source's own host
                  <img src={card.imageUrl} alt="" width={40} height={56} loading="lazy" className={styles.image} />
                ) : (
                  <span className={styles.placeholder} data-testid="image-placeholder" aria-hidden="true" />
                )}
                <span className={styles.text}>
                  <span className={styles.name}>{card.name}</span>
                  <span className={styles.meta}>
                    {card.setName}
                    {card.number ? ` · #${card.number}` : ""}
                  </span>
                </span>
                <span className={styles.rarity}>{card.rarity ?? ""}</span>
              </Link>
            </li>
          ))}
        </ul>
      );
  }
}
