import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardDetail } from "@/components/browse/CardDetail";
import { Loading } from "@/components/states/Loading";
import { getCard, parseCardId } from "@/lib/browse/card";
import { getCurrency } from "@/lib/currency-server";
import { SITE_TITLE } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = parseCardId((await params).id);
  const card = id === null ? null : await getCard(id).catch(() => null);
  return { title: card ? `${card.name} · ${card.set.name} | ${SITE_TITLE}` : `Card | ${SITE_TITLE}` };
}

/** One card with its set, variants (C-04) and how current each price is (P-02). Public. A failed read goes to the error boundary. */
async function Content({ params }: Props) {
  const id = parseCardId((await params).id);
  if (id === null) notFound();
  const card = await getCard(id);
  if (!card) notFound();
  // The age of a price is judged at request time, never during a prerender.
  await connection();
  return <CardDetail card={card} now={new Date()} currency={await getCurrency()} />;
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
