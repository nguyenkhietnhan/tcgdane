/**
 * Edits and removes one holding (SCRUM-32). Each write applies only while the holding still has the
 * quantity, condition, cost and manual price the collector was shown, in one statement, so that a change made
 * meanwhile is never overwritten or removed.
 */

import type { Query } from "@/lib/db";
import type { Condition, Cost } from "./holding";

export type Shown = { quantity: number; condition: Condition | null; cost: Cost | null; override: Cost | null };

export type Target = { portfolioId: string; holdingId: string; shown: Shown };

/** The columns an edit writes. Condition, cost and manual price are left out when unchanged. */
export type Edit = {
  quantity: number;
  condition?: Condition;
  cost_usd?: number | null;
  cost_vnd?: number | null;
  cost_currency?: Cost["currency"] | null;
  override_usd?: number | null;
  override_vnd?: number | null;
  override_currency?: Cost["currency"] | null;
};

/** "changed": the holding is there but no longer as shown, or the write was refused. */
export type Written = "ok" | "changed" | "gone";

/** The only column names that are ever put into a statement. */
const EDITABLE = [
  "quantity",
  "condition",
  "cost_usd",
  "cost_vnd",
  "cost_currency",
  "override_usd",
  "override_vnd",
  "override_currency",
] as const satisfies readonly (keyof Edit)[];

/** The holding as it was shown, as a condition on values `$n` following the ones in `values`. */
function matching({ portfolioId, holdingId, shown }: Target, values: unknown[]): string {
  const equals = (column: string, value: unknown) => `${column} = $${values.push(value)}`;
  const amount = (prefix: "cost" | "override", saved: Cost | null | undefined) =>
    saved
      ? [
          equals(`${prefix}_currency`, saved.currency),
          equals(`${prefix}_usd`, saved.usd),
          equals(`${prefix}_vnd`, saved.vnd),
        ]
      : // Also for a page that never sent one.
        [`${prefix}_currency is null`];
  return [
    equals("id", holdingId),
    equals("portfolio_id", portfolioId),
    equals("quantity", shown.quantity),
    shown.condition === null ? "condition is null" : equals("condition", shown.condition),
    ...amount("cost", shown.cost),
    ...amount("override", shown.override),
  ].join(" and ");
}

async function whyNothingMatched(query: Query, { portfolioId, holdingId }: Target): Promise<Written> {
  const rows = await query("select 1 from public.holding where id = $1 and portfolio_id = $2", [
    holdingId,
    portfolioId,
  ]);
  return rows.length ? "changed" : "gone";
}

export async function updateHolding(query: Query, target: Target, edit: Edit): Promise<Written> {
  const values: unknown[] = [];
  const set = EDITABLE.filter((column) => edit[column] !== undefined)
    .map((column) => `${column} = $${values.push(edit[column])}`)
    .join(", ");
  const rows = await query(`update public.holding set ${set} where ${matching(target, values)} returning id`, values);
  return rows.length ? "ok" : whyNothingMatched(query, target);
}

export async function deleteHolding(query: Query, target: Target): Promise<Written> {
  const values: unknown[] = [];
  const rows = await query(`delete from public.holding where ${matching(target, values)} returning id`, values);
  return rows.length ? "ok" : whyNothingMatched(query, target);
}
