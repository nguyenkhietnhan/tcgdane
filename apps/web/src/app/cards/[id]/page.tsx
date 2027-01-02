import * as Sentry from "@sentry/nextjs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardDetail } from "@/components/browse/CardDetail";
import { AddHolding } from "@/components/portfolio/AddHolding";
import { AddToPortfolio } from "@/components/portfolio/AddToPortfolio";
import { Loading } from "@/components/states/Loading";
import { getCard, parseCardId } from "@/lib/browse/card";
import { getCurrency } from "@/lib/currency-server";
import { getUsdVndRate } from "@/lib/fx/rate";
import { SITE_TITLE } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = parseCardId((await params).id);
  const card = id === null ? null : await getCard(id).catch(() => null);
  return { title: card ? `${card.name} · ${card.set.name} | ${SITE_TITLE}` : `Card | ${SITE_TITLE}` };
}

/** Today's VND rate (D19), or null when none is stored or it cannot be read: the card still shows, without amounts. */
async function todaysRate(now: Date): Promise<number | null> {
  try {
    return await getUsdVndRate(now.toISOString().slice(0, 10));
  } catch (error) {
    Sentry.captureException(error);
    return null;
  }
}

/** One card with its set, variants (C-04), prices and history (P-02, P-04), and adding it (H-02). Public. A failed read goes to the error boundary. */
async function Content({ params }: Props) {
  const id = parseCardId((await params).id);
  if (id === null) notFound();
  const card = await getCard(id);
  if (!card) notFound();
  // The age of a price is judged at request time, never during a prerender.
  await connection();
  const now = new Date();
  const currency = await getCurrency();
  const vndRate = currency === "VND" ? await todaysRate(now) : null;
  return (
    <CardDetail
      card={card}
      now={now}
      currency={currency}
      vndRate={vndRate}
      add={
        card.variants.length > 0 ? (
          // A part of its own, so that reading the collector does not hold the card back.
          <Suspense fallback={<AddToPortfolio />}>
            <AddHolding card={card} />
          </Suspense>
        ) : null
      }
    />
  );
}

export default function CardPage(props: Props) {
  return (
    <main>
      <Suspense fallback={<Loading />}>
        <Content {...props} />
      </Suspense>
    </main>
  );
}
