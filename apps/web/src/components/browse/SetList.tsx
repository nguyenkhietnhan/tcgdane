import Link from "next/link";
import { formatDataDate } from "@/lib/browse/freshness";
import type { SetSummary } from "@/lib/browse/queries";
import { setHref } from "@/lib/browse/set-href";
import { SetLogo } from "./SetLogo";

export const NO_ERA = "Other";

/** Runs of sets with the same era; the list already keeps an era together. */
function byEra(sets: SetSummary[]): { era: string; sets: SetSummary[] }[] {
  const groups: { era: string; sets: SetSummary[] }[] = [];
  for (const set of sets) {
    const era = set.era ?? NO_ERA;
    const last = groups.at(-1);
    if (last?.era === era) last.sets.push(set);
    else groups.push({ era, sets: [set] });
  }
  return groups;
}

/** Sets as logo tiles under their era (C-03, SCRUM-139). */
export function SetList({ sets }: { sets: SetSummary[] }) {
  return (
    <div className="flex flex-col gap-8">
      {byEra(sets).map((group, index) => (
        <section key={`${index} ${group.era}`} aria-label={group.era} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{group.era}</h2>
          <ul className="grid list-none grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3">
            {group.sets.map((set) => (
              <li key={`${set.gameSlug}/${set.code}`} className="min-w-0">
                <Link
                  href={setHref(set.gameSlug, set.code)}
                  className="flex h-full flex-col gap-1 rounded-panel border border-line-panel p-3"
                >
                  <SetLogo name={set.name} url={set.logoUrl} />
                  <span className="text-sm font-semibold wrap-break-word">{set.name}</span>
                  <span className="text-xs text-ink-muted">
                    {[
                      set.code,
                      `${set.cardCount} ${set.cardCount === 1 ? "card" : "cards"}`,
                      set.releaseDate ? formatDataDate(set.releaseDate) : null,
                    ]
                      .filter(Boolean)
                      .join(" \u00b7 ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
