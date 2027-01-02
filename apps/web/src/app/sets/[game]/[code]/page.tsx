import * as Sentry from "@sentry/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardGrid } from "@/components/browse/CardGrid";
import { Pagination } from "@/components/browse/Pagination";
import { NO_RATE_MESSAGE } from "@/components/browse/CardDetail";
import { NO_ERA } from "@/components/browse/SetList";
import { SetLogo } from "@/components/browse/SetLogo";
import { EmptyState } from "@/components/states/EmptyState";
import { Loading } from "@/components/states/Loading";
import { formatDataDate } from "@/lib/browse/freshness";
import { parsePage, totalPages } from "@/lib/browse/pagination";
import { getSet, listSetCards } from "@/lib/browse/queries";
import { decodeParam, setHref } from "@/lib/browse/set-href";
import { getCurrency } from "@/lib/currency-server";
import { getUsdVndRate } from "@/lib/fx/rate";
import { CONVERTED_NOTE } from "@/lib/money";
import { SITE_TITLE } from "@/lib/site";

type Props = {
  params: Promise<{ game: string; code: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

/** The tab title is the set name. An unknown code or a failed read gives the plain title; the page handles those itself. */
export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { game: rawGame, code: rawCode } = await params;
  const game = decodeParam(rawGame);
  const code = decodeParam(rawCode);
  const set = await getSet(game, code).catch(() => null);
  return { title: set ? `${set.name} | ${SITE_TITLE}` : `Set | ${SITE_TITLE}` };
}

/** The cards of one set in number order, 24 to a page (C-03). Public. */
async function Content({ params, searchParams }: Props) {
  const { game: rawGame, code: rawCode } = await params;
  const game = decodeParam(rawGame);
  const code = decodeParam(rawCode);
  const page = parsePage((await searchParams).page);
  if (page === null) notFound();

  const set = await getSet(game, code);
  if (!set) notFound();

  const { items, total } = await listSetCards(set, page);
  if (items.length === 0 && page > 1) notFound();

  // The currency and the age of a price are judged at request time.
  await connection();
  const now = new Date();
  const currency = await getCurrency();
  let vndRate: number | null = null;
  if (currency === "VND") {
    try {
      vndRate = await getUsdVndRate(now.toISOString().slice(0, 10));
    } catch (error) {
      Sentry.captureException(error);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-muted">
        <Link href="/sets" className="underline">
          All sets
        </Link>
      </p>
      <header className="flex flex-wrap items-center gap-4">
        <div className="w-40">
          <SetLogo name={set.name} url={set.logoUrl} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-xs font-semibold text-ink-muted">{set.era ?? NO_ERA}</p>
          <h1 className="text-2xl font-semibold wrap-break-word">{set.name}</h1>
          <p className="text-sm text-ink-muted">
            {[set.code, set.releaseDate ? `Released ${formatDataDate(set.releaseDate)}` : null]
              .filter(Boolean)
              .join(" \u00b7 ")}
          </p>
        </div>
      </header>
      {currency === "VND" ? (
        <p className="text-sm text-ink-muted">{vndRate === null ? NO_RATE_MESSAGE : CONVERTED_NOTE}</p>
      ) : null}
      {items.length === 0 ? (
        <EmptyState title="No cards" message="This set has no cards yet." />
      ) : (
        <>
          <CardGrid cards={items} now={now} currency={currency} vndRate={vndRate} />
          <Pagination
            basePath={setHref(set.gameSlug, set.code)}
            page={page}
            pages={totalPages(total)}
          />
        </>
      )}
    </div>
  );
}

export default function SetPage(props: Props) {
  return (
    <main>
      <Suspense fallback={<Loading />}>
        <Content {...props} />
      </Suspense>
    </main>
  );
}
