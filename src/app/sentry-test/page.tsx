"use client";

import { useState } from "react";

// Temporary: proves that Sentry receives errors. Remove after checking.
export default function SentryTestPage() {
  const [broken, setBroken] = useState(false);
  if (broken) throw new Error("SCRUM-16 test: render error");

  return (
    <main style={{ padding: "2rem", display: "flex", gap: "1rem" }}>
      <button
        type="button"
        id="throw"
        onClick={() => {
          throw new Error("SCRUM-16 test: browser error");
        }}
      >
        Throw in the browser
      </button>
      <button type="button" id="break" onClick={() => setBroken(true)}>
        Break the page
      </button>
    </main>
  );
}
