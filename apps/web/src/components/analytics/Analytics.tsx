"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { safePath, track } from "@/lib/analytics/track";
import { umamiSender } from "@/lib/analytics/umami";

/** Records each page view, and the searches sent with a form (Home, Explore). Renders nothing. */
export function Analytics() {
  const pathname = usePathname();
  // Declared first, so that the sender is there for the first page view.
  useEffect(() => {
    window.tcgAnalytics = umamiSender(process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID, () => ({
      hostname: window.location.hostname,
      screen: `${window.screen.width}x${window.screen.height}`,
      language: navigator.language,
      path: safePath(window.location.pathname),
    }));
  }, []);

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
