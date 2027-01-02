import { CardTile } from "@/components/cards/CardTile";
import type { CardProps } from "@/components/cards/parts";
import type { CardSummary } from "@/lib/cards/card";

/** A grid of the shared card tiles (SCRUM-139). */
export function CardGrid({ cards, ...props }: Omit<CardProps, "card"> & { cards: CardSummary[] }) {
  return (
    <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4.5 gap-y-7">
      {cards.map((card) => (
        <li key={card.id} className="min-w-0">
          <CardTile card={card} {...props} />
        </li>
      ))}
    </ul>
  );
}
