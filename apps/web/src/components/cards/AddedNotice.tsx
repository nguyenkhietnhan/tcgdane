"use client";

import { createContext, type ReactNode, useState } from "react";

/** Set where adding a card can take it off the page; null where the tile itself can say so. */
export const Announce = createContext<((message: string) => void) | null>(null);

/**
 * Says what was added after the card has left the list, as under "Not owned" (SCRUM-137). It
 * stays mounted through the page's refresh, which the card's own button does not.
 */
export function AddedNotice({ active, children }: { active: boolean; children: ReactNode }) {
  const [message, setMessage] = useState("");
  return (
    <Announce value={active ? setMessage : null}>
      <p role="status" className="text-sm font-semibold">
        {active ? message : ""}
      </p>
      {children}
    </Announce>
  );
}
