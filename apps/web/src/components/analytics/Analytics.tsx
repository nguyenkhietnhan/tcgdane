"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/analytics/track";

/** Records each page view, and the searches sent with a form (Home, Explore). Renders nothing. */
export function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    track({ name: "page_view", path: pathname });
  }, [pathname]);

  useEffect(() => {
    function onSubmit(event: Event) {
      const field = (event.target as HTMLFormElement).elements.namedItem("q");
      if (field instanceof HTMLInputElement && field.value.trim()) track({ name: "search" });
    }
    // Captured, so that a form that handles its own submit is still counted.
    document.addEventListener("submit", onSubmit, true);
    return () => document.removeEventListener("submit", onSubmit, true);
  }, []);
  return null;
}
