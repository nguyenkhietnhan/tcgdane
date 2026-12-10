import Link from "next/link";
import { EmptyState } from "@/components/states/EmptyState";

export default function NotFound() {
  return (
    <main style={{ textAlign: "center" }}>
      <EmptyState title="Page not found" message="There is nothing at this address." />
      <Link href="/explore" style={{ textDecoration: "underline" }}>
        Go to Explore
      </Link>
    </main>
  );
}
