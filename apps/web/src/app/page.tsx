import * as Sentry from "@sentry/nextjs";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardTile } from "@/components/cards/CardTile";
import { HomeTotals } from "@/components/home/HomeTotals";
import { Loading } from "@/components/states/Loading";
import { getSessionUser } from "@/lib/auth-server/session";
import { getCurrency } from "@/lib/currency-server";
import { withUser } from "@/lib/db";
import { searchExplore } from "@/lib/explore/data";
import { exploreHref, parseExplore } from "@/lib/explore/params";
import { getUsdVndRate } from "@/lib/fx/rate";
import { listDashboardHoldings } from "@/lib/portfolio/dashboard-data";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

/** Well-known names; there is no usage data to pick them from yet (SCRUM-140). */
const POPULAR = ["Charizard", "Pikachu", "Mewtwo", "Eevee", "Gengar", "Umbreon"];
const RECOMMENDED = 12;

// Reading searchParams is request data, so it sits behind a Suspense boundary.
async function Notice({ searchParams }: { searchParams: SearchParams }) {
  const { verified, deleted } = await searchParams;
  if (deleted === "1") return <p role="status">Your account was deleted.</p>;
  if (verified !== "1") return null;
  return (
    <p role="status">Your email is verified. You can now save your collection.</p>
  );
}

/** The day's currency and, for VND, its rate; a failed rate read shows as no rate. */
async function money(now: Date) {
  const currency = await getCurrency();
  let vndRate: number | null = null;
  if (currency === "VND") {
    try {
      vndRate = await getUsdVndRate(now.toISOString().slice(0, 10));
    } catch (error) {
      Sentry.captureException(error);
    }
  }
  return { currency, vndRate };
}

/** A guest sees no totals. A failed check or read goes to the error boundary. */
async function Totals() {
  await connection();
  const user = await getSessionUser();
  if (!user) return null;
  const now = new Date();
  const [holdings, shown] = await Promise.all([withUser(user.id, listDashboardHoldings), money(now)]);
  return <HomeTotals holdings={holdings} today={now.toISOString().slice(0, 10)} {...shown} />;
}

const TOP = parseExplore({ priced: "1", sort: "price-desc" });

/** The highest-priced cards. Public. */
async function Recommended() {
  await connection();
  const now = new Date();
  const [{ cards }, shown] = await Promise.all([searchExplore(TOP, null), money(now)]);
  if (cards.length === 0) return null;
  return (
    <section aria-labelledby="recommended-title" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="recommended-title" className="text-lg font-semibold">
          Recommended cards
        </h2>
        <Link href={exploreHref(TOP)} className="text-sm underline">
          View all
        </Link>
      </div>
      <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4.5 gap-y-7">
        {cards.slice(0, RECOMMENDED).map((card) => (
          <li key={card.id} className="min-w-0">
            <CardTile card={card} now={now} {...shown} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="flex flex-col gap-6">
      <Suspense fallback={null}>
        <Notice searchParams={searchParams} />
      </Suspense>
      <h1 className="text-2xl font-semibold">Welcome to TCG Dane</h1>
      <form action="/explore" className="flex max-w-120 gap-2">
        <input
          type="search"
          name="q"
          aria-label="Find a card"
          placeholder="Card name or number"
          maxLength={100}
          className="h-11 min-w-0 flex-1 rounded-control border border-line bg-soft px-3 text-[15px] text-ink"
        />
        <button type="submit" className="h-11 cursor-pointer rounded-control border-0 bg-primary px-4 font-semibold text-on-primary">
          Search
        </button>
      </form>
      <nav aria-label="Popular" className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-muted">Popular</span>
        {POPULAR.map((name) => (
          <Link key={name} href={`/explore?q=${name}`} className="rounded-control border border-line px-3 py-1">
            {name}
          </Link>
        ))}
      </nav>
      <Suspense fallback={null}>
        <Totals />
      </Suspense>
      <Suspense fallback={<Loading />}>
        <Recommended />
      </Suspense>
    </main>
  );
}
