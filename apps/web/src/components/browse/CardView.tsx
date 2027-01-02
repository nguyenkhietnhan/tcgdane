"use client";

import { type ReactNode, useId, useState } from "react";
import { formatDataDate } from "@/lib/browse/freshness";
import { currentUsd, previousUsd, type VariantPrice } from "@/lib/browse/history";
import type { Currency } from "@/lib/currency";
import { DASH, describeRowPrice } from "@/lib/search/price";
import { PriceChart } from "./PriceChart";
import { SelectedPrinting } from "./selected-printing";

/** One printing as the card page shows it. `stale` is judged on the server, at request time. */
export type Printing = {
  id: number;
  /** Finish and grade, the tile's name. */
  name: string;
  language: string;
  /** Finish, language and grade, for the chart's summary. */
  label: string;
  checkedOn: string | null;
  stale: boolean;
  source: string | null;
  price: VariantPrice | null;
};

type Props = {
  printings: Printing[];
  /** The set's release date, "YYYY-MM-DD", or null when unknown. */
  releaseDate: string | null;
  currency: Currency;
  /** VND for one USD today, used only with VND; null when there is no usable rate. */
  vndRate: number | null;
  image: ReactNode;
  /** The title and the card's facts. */
  intro: ReactNode;
  /** Said above the price when amounts are converted or cannot be shown. */
  notes: ReactNode;
  /** The add button. */
  add: ReactNode;
};

const SOURCES: Record<string, string> = { tcgcsv: "TCGplayer prices via TCGCSV", tcgdex: "TCGdex" };

const COLOUR = { up: "text-gain", down: "text-loss", flat: "text-ink-muted" };
const MARK = { up: "\u25B2 ", down: "\u25BC ", flat: "" };

function describe(printing: Printing, currency: Currency, vndRate: number | null) {
  const { price } = printing;
  if (!price) return describeRowPrice(null, currency, vndRate);
  return describeRowPrice(
    { finish: printing.name, usd: currentUsd(price), previousUsd: previousUsd(price) },
    currency,
    vndRate,
  );
}

/** The card with its printing tiles, the chosen printing's price box and its history (SCRUM-138). */
export function CardView({ printings, releaseDate, currency, vndRate, image, intro, notes, add }: Props) {
  const [picked, setPicked] = useState<number>();
  // One radio group per page: Next keeps earlier card pages in the document, hidden.
  const group = useId();
  const selected = printings.find((p) => p.id === picked) ?? printings.find((p) => p.price) ?? printings[0];
  const shown = selected ? describe(selected, currency, vndRate) : null;
  const money = currency === "USD" || vndRate !== null;

  return (
    <article className="my-4 flex flex-col gap-8">
      <div className="grid gap-6 md:grid-cols-[13.5rem_minmax(0,1fr)] xl:grid-cols-[13.5rem_minmax(0,1fr)_20rem]">
        <div className="w-full max-w-54">{image}</div>
        <div className="flex min-w-0 flex-col gap-3">
          {intro}
          {printings.length === 0 ? (
            <p>This card has no variants.</p>
          ) : (
            <fieldset className="border-0">
              <legend className="sr-only">Printing</legend>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2">
                {printings.map((p) => (
                  <label key={p.id} data-testid="variant" className="cursor-pointer">
                    <input
                      type="radio"
                      name={group}
                      value={p.id}
                      checked={p.id === selected?.id}
                      onChange={() => setPicked(p.id)}
                      className="peer sr-only"
                    />
                    <span className="flex h-full flex-col gap-0.5 rounded-tile border border-line bg-panel px-3 py-2.5 peer-checked:border-primary peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                      <span data-testid="variant-name" className="text-sm font-semibold">
                        {p.name}
                      </span>
                      <span className="text-xs text-ink-muted uppercase">{p.language}</span>
                      <span className="text-base font-semibold tabular-nums">{describe(p, currency, vndRate).price}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>
        <section
          aria-labelledby={`${group}-price`}
          data-testid="price-box"
          className="flex h-fit flex-col gap-2 rounded-panel bg-soft p-6 md:col-span-2 xl:col-span-1"
        >
          <h2 id={`${group}-price`} className="text-xs font-semibold text-ink-muted">
            Price
          </h2>
          {notes}
          {selected && shown ? (
            <>
              <p data-testid="price" className="text-3xl font-semibold tabular-nums">
                {shown.price}
              </p>
              <p className="text-sm tabular-nums">
                <span className="text-ink-muted">24h change </span>
                {shown.change ? (
                  <span data-testid="price-change" data-direction={shown.change.direction} className={COLOUR[shown.change.direction]}>
                    <span aria-hidden="true">{MARK[shown.change.direction]}</span>
                    {shown.change.text}
                  </span>
                ) : (
                  DASH
                )}
              </p>
              <p data-testid="price-source" className="text-sm text-ink-muted">
                {selected.label}
                {selected.source ? ` \u00b7 Source: ${SOURCES[selected.source] ?? selected.source}` : ""}
              </p>
              <p data-testid="price-updated" className="text-sm text-ink-muted">
                {selected.checkedOn === null ? "Insufficient data" : `Last updated ${formatDataDate(selected.checkedOn)}`}
                {selected.stale ? (
                  <>
                    {" "}
                    <span className="rounded-control border border-line bg-panel px-1.5 text-xs">Stale</span>
                  </>
                ) : null}
              </p>
              <SelectedPrinting value={selected.id}>{add}</SelectedPrinting>
            </>
          ) : (
            <p>Insufficient data</p>
          )}
        </section>
      </div>
      {selected && money ? (
        selected.price ? (
          <PriceChart label={selected.label} price={selected.price} releaseDate={releaseDate} currency={currency} vndRate={vndRate ?? undefined} />
        ) : (
          <p className="text-sm text-ink-muted">No price history for this printing yet.</p>
        )
      ) : null}
    </article>
  );
}
