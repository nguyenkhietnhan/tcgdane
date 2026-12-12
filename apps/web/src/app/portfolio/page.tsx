import type { Metadata } from "next";
import { EmptyState } from "@/components/states/EmptyState";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Portfolio | ${SITE_TITLE}` };

export default function PortfolioPage() {
  return (
    <main>
      <EmptyState title="Portfolio" message="Portfolio tracking is not available yet." />
    </main>
  );
}
