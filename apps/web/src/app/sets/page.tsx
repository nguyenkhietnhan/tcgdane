import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Pagination } from "@/components/browse/Pagination";
import { SetList } from "@/components/browse/SetList";
import styles from "@/components/browse/browse.module.css";
import { EmptyState } from "@/components/states/EmptyState";
import { Loading } from "@/components/states/Loading";
import { parsePage, totalPages } from "@/lib/browse/pagination";
import { listSets } from "@/lib/browse/queries";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Sets | ${SITE_TITLE}` };

type Props = { searchParams: Promise<{ page?: string | string[] }> };

/** Sets, newest release first, 24 to a page (C-03). Public. A failed read goes to the error boundary. */
async function Content({ searchParams }: Props) {
  const page = parsePage((await searchParams).page);
  if (page === null) notFound();

  const { items, total } = await listSets(page);
  if (items.length === 0) {
    if (page > 1) notFound();
    return <EmptyState title="Sets" message="There are no sets yet." />;
  }

  return (
    <>
      <h1 className={styles.heading}>Sets</h1>
      <SetList sets={items} />
      <Pagination basePath="/sets" page={page} pages={totalPages(total)} />
    </>
  );
}

export default function SetsPage(props: Props) {
  return (
    <main>
      <Suspense fallback={<Loading />}>
        <Content {...props} />
      </Suspense>
    </main>
  );
}
