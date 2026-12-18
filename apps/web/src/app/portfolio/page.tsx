import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { PortfolioManager } from "@/components/portfolio/PortfolioManager";
import { Loading } from "@/components/states/Loading";
import { isAuthServiceFailure } from "@/lib/portfolio/auth";
import { listPortfolios } from "@/lib/portfolio/list";
import { createClient } from "@/lib/supabase/server";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Portfolio | ${SITE_TITLE}` };

/**
 * Reads the signed-in user (request data, so behind Suspense). connection() keeps the session read
 * out of any prerender; it stays outside the try, which would swallow its interruption.
 * An auth-service failure is an error, not signed out.
 */
async function Content() {
  await connection();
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
  if (!supabase || !signedIn) return <SignInPrompt returnTo="/portfolio" />;
  // A failed read throws to error.tsx, which offers a retry; it must not look like an empty list.
  return <PortfolioManager portfolios={await listPortfolios(supabase)} />;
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
