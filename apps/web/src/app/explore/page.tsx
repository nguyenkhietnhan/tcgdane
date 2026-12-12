import type { Metadata } from "next";
import { EmptyState } from "@/components/states/EmptyState";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: `Explore | ${SITE_TITLE}` };

export default function ExplorePage() {
  return (
    <main>
      <EmptyState title="Explore" message="Card search and browsing are not available yet." />
    </main>
  );
}
