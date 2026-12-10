import type { Metadata } from "next";
import { EmptyState } from "@/components/states/EmptyState";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Sets | ${SITE_TITLE}` };

export default function SetsPage() {
  return (
    <main>
      <EmptyState title="Sets" message="The set list is not available yet." />
    </main>
  );
}
