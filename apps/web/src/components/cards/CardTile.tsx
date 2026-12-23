import Link from "next/link";
import { shownRarity } from "@/lib/cards/card";
import { AddCardButton } from "./AddCardButton";
import { CardImage, CardPriceLine, type CardProps } from "./parts";

/** A card in a grid (SCRUM-136). */
export function CardTile(props: CardProps) {
  const { card } = props;
  return (
    <article className="flex min-w-0 flex-col gap-1.5">
      <Link href={`/cards/${card.id}`} className="flex flex-col gap-1.5">
        <CardImage card={card} className="aspect-[5/7] w-full rounded-tile" />
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-semibold">{card.name}</span>
          {card.number ? <span className="text-xs text-ink-muted">#{card.number}</span> : null}
        </span>
      </Link>
      <span className="truncate text-xs text-ink-muted">
        {[card.setName, shownRarity(card.rarity)].filter(Boolean).join(" \u00b7 ")}
      </span>
      <span className="flex items-start justify-between gap-2">
        <CardPriceLine {...props} />
        <AddCardButton card={card} />
      </span>
    </article>
  );
}
