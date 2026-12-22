import * as Sentry from "@sentry/nextjs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { HoldingList } from "@/components/portfolio/HoldingList";
import { Loading } from "@/components/states/Loading";
import { getCurrency } from "@/lib/currency-server";
import { getUsdVndRate } from "@/lib/fx/rate-supabase";
import { isAuthServiceFailure } from "@/lib/portfolio/auth";
import { listHoldings } from "@/lib/portfolio/holdings";
import { createClient } from "@/lib/supabase/server";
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
  let supabase;
  let signedIn = false;
  let authError = null;
  try {
    supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    authError = error;
    signedIn = Boolean(data.user);
  } catch {
    // Supabase missing or unreachable: treat as signed out.
  }
  if (!signedIn && isAuthServiceFailure(authError)) throw new Error("portfolio sign-in check failed");
  if (!supabase || !signedIn) return <SignInPrompt returnTo={`/portfolio/${id}`} />;

  const portfolio = await supabase.from("portfolio").select("name").eq("id", id).maybeSingle();
  // A failed read throws to error.tsx; it must not look like an empty or missing portfolio.
  if (portfolio.error) throw new Error(`portfolio read failed (${portfolio.error.code})`);
  if (!portfolio.data) notFound();

  const holdings = await listHoldings(supabase, id);
  const currency = await getCurrency();
  let vndRate: number | null = null;
  if (currency === "VND") {
    try {
      vndRate = await getUsdVndRate(supabase, new Date().toISOString().slice(0, 10));
    } catch (error) {
      Sentry.captureException(error);
    }
  }
  return (
    <HoldingList portfolioId={id} name={String(portfolio.data.name)} holdings={holdings} currency={currency} vndRate={vndRate} />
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
