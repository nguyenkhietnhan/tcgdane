import * as Sentry from "@sentry/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { NO_RATE_MESSAGE } from "@/components/browse/CardDetail";
import { Pagination } from "@/components/browse/Pagination";
import { AddedNotice } from "@/components/cards/AddedNotice";
import { CardRow } from "@/components/cards/CardRow";
import { CardTile } from "@/components/cards/CardTile";
import { Filters } from "@/components/explore/Filters";
import { EmptyState } from "@/components/states/EmptyState";
import { Loading } from "@/components/states/Loading";
import { Pills } from "@/components/ui/Pills";
import { getSessionUser } from "@/lib/auth-server/session";
import { totalPages } from "@/lib/browse/pagination";
import { getCurrency } from "@/lib/currency-server";
import { loadOptions, loadOwned, searchExplore } from "@/lib/explore/data";
import { exploreHref, parseExplore, type RawParams } from "@/lib/explore/params";
import { getUsdVndRate } from "@/lib/fx/rate";
import { CONVERTED_NOTE } from "@/lib/money";
import { withReturnPath } from "@/lib/return-path";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Explore | ${SITE_TITLE}` };

type Props = { searchParams: Promise<RawParams> };

/** Every card with filters, sort and pages (SCRUM-137). Public. A failed read goes to the error boundary. */
async function Content({ searchParams }: Props) {
  const params = parseExplore(await searchParams);
  if (params.page === null) notFound();
  // The session, the currency and the age of a price are all judged at request time.
  await connection();
  const now = new Date();
  // Outside any try (SCRUM-49): a failed check goes to the error boundary, not to the guest view.
  const user = await getSessionUser();
  const [options, mine, currency] = await Promise.all([loadOptions(), user ? loadOwned(user.id) : null, getCurrency()]);
  const { cards, total } = await searchExplore(params, mine?.owned ?? null);
  if (cards.length === 0 && params.page > 1) {
    // Under an ownership filter the last card of a page can leave it by being added.
    if (params.owned) redirect(exploreHref(params, 1));
    notFound();
  }

  let vndRate: number | null = null;
  if (currency === "VND") {
    try {
      vndRate = await getUsdVndRate(now.toISOString().slice(0, 10));
    } catch (error) {
      Sentry.captureException(error);
    }
  }
  const props = { now, currency, vndRate };
  const view = (name: "grid" | "list") => exploreHref({ ...params, view: name });
  // A return path is limited to 200 characters; a longer one comes back to plain Explore.
  const here = exploreHref(params);

  return (
    <div className="flex flex-col gap-5">
      {/* Keyed by the address, so the fields follow it after a navigation. */}
      <Filters key={`filters ${exploreHref(params, 1)}`} params={params} options={options} signedIn={user !== null} />
      {user === null ? (
        <p className="text-sm text-ink-muted">
          <Link href={withReturnPath("/sign-in", here.length <= 200 ? here : "/explore")} className="underline">
            Sign in
          </Link>{" "}
          to filter by what you own.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p data-testid="result-count" className="text-sm text-ink-muted">
          {total.toLocaleString("en-US")} {total === 1 ? "card" : "cards"}
        </p>
        <Pills
          label="View"
          items={[
            { href: view("grid"), label: "Grid" },
            { href: view("list"), label: "List" },
          ]}
          current={view(params.view)}
        />
      </div>
      {currency === "VND" ? (
        <p className="text-sm text-ink-muted">{vndRate === null ? NO_RATE_MESSAGE : CONVERTED_NOTE}</p>
      ) : null}
      <AddedNotice key={`added ${exploreHref(params, 1)}`} active={params.owned === "no"}>
      {cards.length === 0 ? (
        <EmptyState
          title="No cards found"
          message="Try fewer filters or a shorter name."
          action={
            <Link href="/explore" className="underline">
              Clear filters
            </Link>
          }
        />
      ) : params.view === "list" ? (
        <ul className="list-none">
          {cards.map((card) => (
            <li key={card.id}>
              <CardRow card={card} owned={mine?.quantities.get(card.id)} {...props} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4.5 gap-y-7">
          {cards.map((card) => (
            <li key={card.id} className="min-w-0">
              <CardTile card={card} {...props} />
            </li>
          ))}
        </ul>
      )}
      </AddedNotice>
      <Pagination basePath={exploreHref(params, 1)} page={params.page} pages={totalPages(total)} />
    </div>
  );
}

export default function ExplorePage(props: Props) {
  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">Explore</h1>
      <Suspense fallback={<Loading />}>
        <Content {...props} />
      </Suspense>
    </main>
  );
}
