import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CardGrid } from "@/components/browse/CardGrid";
import { Pagination } from "@/components/browse/Pagination";
import styles from "@/components/browse/browse.module.css";
import { EmptyState } from "@/components/states/EmptyState";
import { Loading } from "@/components/states/Loading";
import { parsePage, totalPages } from "@/lib/browse/pagination";
import { getSet, listSetCards } from "@/lib/browse/queries";
import { decodeParam, setHref } from "@/lib/browse/set-href";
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

  const { items, total } = await listSetCards(set.gameSlug, set.code, page);
  if (items.length === 0 && page > 1) notFound();

  return (
    <>
      <p className={styles.meta}>
        <Link href="/sets">All sets</Link>
      </p>
      <h1 className={styles.heading}>{set.name}</h1>
      {set.releaseDate ? <p className={styles.meta}>Released {set.releaseDate}</p> : null}
      {items.length === 0 ? (
        <EmptyState title="No cards" message="This set has no cards yet." />
      ) : (
        <>
          <CardGrid cards={items} />
          <Pagination
            basePath={setHref(set.gameSlug, set.code)}
            page={page}
            pages={totalPages(total)}
          />
        </>
      )}
    </>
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
