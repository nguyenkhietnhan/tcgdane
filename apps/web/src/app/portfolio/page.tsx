import * as Sentry from "@sentry/nextjs";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { Dashboard } from "@/components/portfolio/Dashboard";
import { PortfolioManager } from "@/components/portfolio/PortfolioManager";
import { Loading } from "@/components/states/Loading";
import { getSessionUser } from "@/lib/auth-server/session";
import { getCurrency } from "@/lib/currency-server";
import { withUser } from "@/lib/db";
import { getUsdVndRate } from "@/lib/fx/rate";
import { listDashboardHoldings } from "@/lib/portfolio/dashboard-data";
import { collectionFigures } from "@/lib/portfolio/figures";
import { type Holding, listHoldings } from "@/lib/portfolio/holdings";
import { listPortfolios } from "@/lib/portfolio/list";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Portfolio | ${SITE_TITLE}` };

/**
 * Reads the signed-in user (request data, so behind Suspense, after connection()). A failed
 * check or read throws to error.tsx, which offers a retry; it is neither "signed out" nor an
 * empty list.
 */
async function Content() {
  await connection();
  const user = await getSessionUser();
  if (!user) return <SignInPrompt returnTo="/portfolio" />;
  const [{ portfolios, holdings, byId }, currency] = await Promise.all([
    withUser(user.id, async (query) => {
      const portfolios = await listPortfolios(query);
      // One after another: the statements share the collector's connection.
      const byId: [string, Holding[]][] = [];
      for (const { id } of portfolios) byId.push([id, await listHoldings(query, id)]);
      return { portfolios, holdings: await listDashboardHoldings(query), byId };
    }),
    getCurrency(),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  let vndRate: number | null = null;
  if (currency === "VND") {
    try {
      vndRate = await getUsdVndRate(today);
    } catch (error) {
      Sentry.captureException(error);
    }
  }
  // The dashboard over all portfolios stands above their list (SCRUM-37).
  return (
    <>
      <Dashboard holdings={holdings} currency={currency} vndRate={vndRate} today={today} />
      <PortfolioManager portfolios={portfolios} {...collectionFigures(byId, currency, vndRate)} />
    </>
  );
}

export default function PortfolioPage() {
  return (
    <main>
      <Suspense fallback={<Loading />}>
        <Content />
      </Suspense>
    </main>
  );
}
