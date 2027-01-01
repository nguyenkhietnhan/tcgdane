import Link from "next/link";
import type { ReactNode } from "react";
import { shownRarity } from "@/lib/cards/card";
import type { CardDetailData, CardVariant } from "@/lib/browse/card";
import { priceFreshness } from "@/lib/browse/freshness";
import { setHref } from "@/lib/browse/set-href";
import type { Currency } from "@/lib/currency";
import { CONVERTED_NOTE } from "@/lib/money";
import { CardView } from "./CardView";

export { CONVERTED_NOTE };
export const NO_RATE_MESSAGE = "Prices in VND are unavailable right now.";

/** `vndRate` is VND for one USD today, used only with VND; null when there is no usable rate. */
type Props = { card: CardDetailData; now: Date; currency?: Currency; vndRate?: number | null; add?: ReactNode };

const join = (...parts: (string | null)[]) => parts.filter(Boolean).join(" \u00b7 ");

const printing = (v: CardVariant, now: Date) => ({
  id: v.id,
  name: join(v.finish, v.grade),
  language: v.language,
  label: join(v.finish, v.language, v.grade),
  checkedOn: v.checkedOn,
  stale: priceFreshness(v.checkedOn, now) === "stale",
  source: v.source,
  price: v.price,
});

export function CardDetail({ card, now, currency = "USD", vndRate = null, add = null }: Props) {
  return (
    <CardView
      // Another card starts with its own choices.
      key={card.id}
      printings={card.variants.map((v) => printing(v, now))}
      releaseDate={card.set.releaseDate}
      currency={currency}
      vndRate={vndRate}
      add={add}
      image={
        card.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- our stored copy, served as it is
          <img src={card.imageUrl} alt={card.name} className="block aspect-[5/7] w-full rounded-tile object-cover" />
        ) : (
          <span role="img" aria-label="No image available" className="block aspect-[5/7] w-full rounded-tile bg-soft" />
        )
      }
      intro={
        <>
          <h1 className="text-3xl font-semibold wrap-break-word">{card.name}</h1>
          <p className="text-sm text-ink-muted">
            <Link href={setHref(card.set.gameSlug, card.set.code)} className="underline">
              {card.set.name}
            </Link>
          </p>
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {card.number ? (
              <div className="flex gap-2">
                <dt className="text-ink-muted">Number</dt>
                <dd>{card.number}</dd>
              </div>
            ) : null}
            {shownRarity(card.rarity) ? (
              <div className="flex gap-2">
                <dt className="text-ink-muted">Rarity</dt>
                <dd>{card.rarity}</dd>
              </div>
            ) : null}
          </dl>
        </>
      }
      notes={
        <>
          {currency === "VND" ? <p className="text-xs text-ink-muted">{CONVERTED_NOTE}</p> : null}
          {currency === "VND" && vndRate === null ? <p>{NO_RATE_MESSAGE}</p> : null}
        </>
      }
    />
  );
}
