import * as Sentry from "@sentry/nextjs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { HoldingList } from "@/components/portfolio/HoldingList";
import { Loading } from "@/components/states/Loading";
import { getSessionUser } from "@/lib/auth-server/session";
import { getCurrency } from "@/lib/currency-server";
import { withUser } from "@/lib/db";
import { getUsdVndRate } from "@/lib/fx/rate";
import { listHoldings } from "@/lib/portfolio/holdings";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Portfolio | ${SITE_TITLE}` };

type Props = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * One portfolio's holdings and total (SCRUM-31). Private: checks the user itself, as /portfolio
 * does. Another collector's portfolio is "not found", since row-level security hides it.
 */
async function Content({ params }: Props) {
  await connection();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const user = await getSessionUser();
  if (!user) return <SignInPrompt returnTo={`/portfolio/${id}`} />;

  // A failed read throws to error.tsx; it must not look like an empty or missing portfolio.
  const found = await withUser(user.id, async (query) => {
    const [portfolio] = await query<{ name: string }>("select name from public.portfolio where id = $1", [id]);
    return portfolio ? { name: portfolio.name, holdings: await listHoldings(query, id) } : null;
  });
  if (!found) notFound();

  const currency = await getCurrency();
  let vndRate: number | null = null;
  if (currency === "VND") {
    try {
      vndRate = await getUsdVndRate(new Date().toISOString().slice(0, 10));
    } catch (error) {
      Sentry.captureException(error);
    }
  }
  return (
    <HoldingList portfolioId={id} name={found.name} holdings={found.holdings} currency={currency} vndRate={vndRate} />
  );
}

export default function PortfolioDetailPage(props: Props) {
  return (
    <main>
      <Suspense fallback={<Loading />}>
        <Content {...props} />
      </Suspense>
    </main>
  );
}
