import { priceFreshness } from "@/lib/browse/freshness";
import type { CardSummary } from "@/lib/cards/card";
import type { Currency } from "@/lib/currency";
import { describeRowPrice } from "@/lib/search/price";

/** What the tile and the row need besides the card. `vndRate` is VND for one USD today. */
export type CardProps = { card: CardSummary; now: Date; currency?: Currency; vndRate?: number | null };

export function CardImage({ card, className }: { card: CardSummary; className: string }) {
  return card.imageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- our stored copy, served as it is
    <img src={card.imageUrl} alt={card.name} loading="lazy" className={`block object-cover ${className}`} />
  ) : (
    <span role="img" aria-label="No image available" className={`block bg-soft ${className}`} />
  );
}

const MARK = { up: "\u25B2", down: "\u25BC", flat: "" };
const COLOUR = { up: "text-gain", down: "text-loss", flat: "text-ink-muted" };

/** The printing's price, its one-day change and whether it is stale. A missing price is a dash. */
export function CardPriceLine({ card, now, currency = "USD", vndRate = null }: CardProps) {
  const { price, change } = describeRowPrice(card.price, currency, vndRate);
  return (
    <span className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span data-testid="card-price" className="text-base font-semibold">
        {price}
      </span>
      {change ? (
        <span data-testid="card-change" data-direction={change.direction} className={`text-xs ${COLOUR[change.direction]}`}>
          {MARK[change.direction] ? <span aria-hidden="true">{MARK[change.direction]} </span> : null}
          {change.text}
        </span>
      ) : null}
      {card.price ? <span className="text-xs text-ink-muted">{card.price.finish}</span> : null}
      {card.price && priceFreshness(card.price.checkedOn, now) === "stale" ? (
        <span className="rounded-control border border-line px-1 text-xs text-ink-muted">Stale</span>
      ) : null}
    </span>
  );
}
