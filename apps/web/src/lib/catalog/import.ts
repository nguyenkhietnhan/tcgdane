// The import run: walk the sets and cards of the source and write them (plan.md).

import { isPhysicalSet, mapCard, mapSet } from "./map.ts";
import type { CatalogSource } from "./tcgdex.ts";
import type { CatalogWriter, Outcome } from "./writer.ts";

export type Counts = Record<Outcome, number>;

export type SetReport = {
  code: string;
  name: string;
  cards: Counts;
  failed: number;
};

export type Failure = { what: string; reason: string };

export type Summary = {
  sets: Counts;
  cards: Counts;
  /** Variants in the cards written or checked this run. */
  variants: number;
  withoutImage: number;
  withoutRarity: number;
  variantsWithoutProductId: number;
  skippedSets: string[];
  perSet: SetReport[];
  failures: Failure[];
};

export type ImportOptions = {
  source: CatalogSource;
  writer: CatalogWriter;
  /** Import only these source set IDs. Empty or missing means all. */
  setIds?: string[];
  onSet?: (report: SetReport) => void;
};

const emptyCounts = (): Counts => ({ added: 0, updated: 0, unchanged: 0 });
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export async function runImport(options: ImportOptions): Promise<Summary> {
  const { source, writer } = options;
  const summary: Summary = {
    sets: emptyCounts(),
    cards: emptyCounts(),
    variants: 0,
    withoutImage: 0,
    withoutRarity: 0,
    variantsWithoutProductId: 0,
    skippedSets: [],
    perSet: [],
    failures: [],
  };

  // Without the set list nothing can be done: this is a failed run, not a partial one.
  let list;
  try {
    list = await source.listSets();
  } catch (error) {
    summary.failures.push({ what: "set list", reason: message(error) });
    return summary;
  }

  const wanted = options.setIds && options.setIds.length > 0 ? new Set(options.setIds) : null;
  if (wanted) {
    for (const id of wanted) {
      if (!list.some((item) => item.id === id)) {
        summary.failures.push({ what: `set ${id}`, reason: "not in the source's set list" });
      }
    }
  }

  for (const item of list) {
    if (wanted && !wanted.has(item.id)) continue;

    let detail;
    try {
      detail = await source.getSet(item.id);
    } catch (error) {
      summary.failures.push({ what: `set ${item.id}`, reason: message(error) });
      continue;
    }

    if (!isPhysicalSet(detail)) {
      summary.skippedSets.push(detail.id);
      continue;
    }

    const report: SetReport = { code: detail.id, name: detail.name, cards: emptyCounts(), failed: 0 };
    try {
      summary.sets[await writer.writeSet(mapSet(detail))]++;
    } catch (error) {
      summary.failures.push({ what: `set ${detail.id}`, reason: message(error) });
      continue;
    }

    for (const listed of detail.cards ?? []) {
      try {
        const row = mapCard(await source.getCard(listed.id), detail.id);
        const outcome = await writer.writeCard(row);
        report.cards[outcome]++;
        summary.cards[outcome]++;
        summary.variants += row.variants.length;
        if (!row.imageUrl) summary.withoutImage++;
        if (!row.rarity) summary.withoutRarity++;
        summary.variantsWithoutProductId += row.variants.filter(
          (variant) => variant.tcgplayerProductId === null,
        ).length;
      } catch (error) {
        report.failed++;
        summary.failures.push({ what: `card ${listed.id}`, reason: message(error) });
      }
    }

    summary.perSet.push(report);
    options.onSet?.(report);
  }

  return summary;
}
