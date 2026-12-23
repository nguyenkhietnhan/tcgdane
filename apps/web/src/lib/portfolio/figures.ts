/** Value and gain/loss of each collection as shown in the collections table (SCRUM-141). */

import type { Currency } from "@/lib/currency";
import { formatGain, formatUsd, formatVnd } from "@/lib/money";
import type { Holding } from "./holdings";
import { portfolioValue } from "./value";

export function collectionFigures(byId: [string, Holding[]][], currency: Currency, rate: number | null) {
  const money = currency === "VND" ? formatVnd : formatUsd;
  const figures: Record<string, { value: string; gain: string | null }> = {};
  let unpriced = 0;
  for (const [id, holdings] of byId) {
    const worth = portfolioValue(holdings, currency, rate);
    // Without a rate there is nothing to show in VND.
    if (!worth) continue;
    const missing = worth.lines.filter((line) => line.value === null).length;
    unpriced += missing;
    figures[id] = {
      // A collection with cards but no price at all has no value to state.
      value: holdings.length > 0 && missing === holdings.length ? "\u2014" : money(worth.total),
      gain: worth.gain && formatGain(worth.gain, currency),
    };
  }
  return { figures, unpriced };
}
