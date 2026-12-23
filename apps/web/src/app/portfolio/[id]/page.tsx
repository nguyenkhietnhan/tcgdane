import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { SignInPrompt } from "@/components/auth/SignInPrompt";
import { PortfolioUnavailable } from "@/components/portfolio/PortfolioUnavailable";
import { Loading } from "@/components/states/Loading";
import { getSessionUser } from "@/lib/auth-server/session";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Portfolio | ${SITE_TITLE}` };

type Props = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** One portfolio. Private: checks the user itself. SCRUM-125 brings the holdings back (HoldingList). */
async function Content({ params }: Props) {
  await connection();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  if (!(await getSessionUser())) return <SignInPrompt returnTo={`/portfolio/${id}`} />;
  return <PortfolioUnavailable />;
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
