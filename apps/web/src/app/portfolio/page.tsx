import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { PortfolioUnavailable } from "@/components/portfolio/PortfolioUnavailable";
import { Loading } from "@/components/states/Loading";
import { getSessionUser } from "@/lib/auth-server/session";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Portfolio | ${SITE_TITLE}` };

/**
 * Reads the signed-in user (request data, so behind Suspense, after connection()). A failed
 * check throws to error.tsx; it is not "signed out". SCRUM-125 brings the dashboard and the
 * list back (Dashboard, PortfolioManager).
 */
async function Content() {
  await connection();
  if (!(await getSessionUser())) return <SignInPrompt returnTo="/portfolio" />;
  return <PortfolioUnavailable />;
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
