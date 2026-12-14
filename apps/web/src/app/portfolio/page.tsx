import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { EmptyState } from "@/components/states/EmptyState";
import { createClient } from "@/lib/supabase/server";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Portfolio | ${SITE_TITLE}` };

/** Reads the signed-in user (request data, so behind Suspense). Any failure counts as signed out. */
async function Content() {
  let signedIn = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    signedIn = Boolean(data.user);
  } catch {
    // Supabase missing or unreachable: treat as signed out.
  }
  if (!signedIn) return <SignInPrompt returnTo="/portfolio" />;
  return <EmptyState title="Portfolio" message="Portfolio tracking is not available yet." />;
}

export default function PortfolioPage() {
  return (
    <main>
      <Suspense fallback={null}>
        <Content />
      </Suspense>
    </main>
  );
}
