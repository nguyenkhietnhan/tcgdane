import Link from "next/link";
import { shownRarity } from "@/lib/cards/card";
import { AddCardButton } from "./AddCardButton";
import { CardImage, CardPriceLine, type CardProps } from "./parts";

/** A card in a list, with how many the collector owns (SCRUM-136). */
export function CardRow({ owned = 0, ...props }: CardProps & { owned?: number }) {
  const { card } = props;
  return (
    <article className="flex items-center gap-3 border-0 border-b border-solid border-line-panel py-2">
      {/* The price goes under the name on a phone, beside it on a wider screen. */}
      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
        <Link href={`/cards/${card.id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <CardImage card={card} className="h-14 w-10 shrink-0 rounded-control" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold">{card.name}</span>
            <span className="truncate text-xs text-ink-muted">
              {[card.setName, card.number ? `#${card.number}` : null, shownRarity(card.rarity)].filter(Boolean).join(" \u00b7 ")}
            </span>
          </span>
        </Link>
        {owned > 0 ? <span className="shrink-0 text-xs text-ink-muted">Qty {owned}</span> : null}
        <CardPriceLine {...props} />
      </div>
      <AddCardButton card={card} />
    </article>
  );
}
